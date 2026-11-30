import {getSignedFileUrl}from "../utlites/s3Helper.js"
import {sql} from "../config/db.js"
import crypto from "crypto"
import axios from "axios";
import { ZipArchive } from "archiver";



export const downloadSharedFolder = async (req, res) => {
    let archive;

    try {
        const { token } = req.params;

        console.log(`[ZIP] Download request received: ${token}`);

        // 1. Find share link
        const [shareLink] = await sql`
            SELECT *
            FROM share_links
            WHERE token = ${token}
        `;

        if (!shareLink) {
            return res.status(404).json({
                message: "Share link not found"
            });
        }

        // 2. Check expiration
        if (
            shareLink.expires_at &&
            new Date(shareLink.expires_at) < new Date()
        ) {
            return res.status(410).json({
                message: "Share link has expired"
            });
        }

        // 3. Check resource type
        if (shareLink.resource_type !== "folder") {
            return res.status(400).json({
                message: "This share link is not for a folder"
            });
        }

        // 4. Check download permission
        if (shareLink.permission !== "download") {
            return res.status(403).json({
                message: "Download permission is not allowed"
            });
        }

        // 5. Get folder
        const [folder] = await sql`
            SELECT id, name, is_trashed
            FROM folders
            WHERE id = ${shareLink.resource_id}
        `;

        if (!folder || folder.is_trashed) {
            return res.status(404).json({
                message: "Shared folder not found"
            });
        }

        // 6. Get all files from folder and nested folders
        const files = await sql`
            WITH RECURSIVE folder_tree AS (
                SELECT
                    id,
                    name,
                    name::TEXT AS folder_path
                FROM folders
                WHERE id = ${folder.id}
                  AND is_trashed = false

                UNION ALL

                SELECT
                    child.id,
                    child.name,
                    (parent.folder_path || '/' || child.name)::TEXT
                FROM folders child
                INNER JOIN folder_tree parent
                    ON child.parent_id = parent.id
                WHERE child.is_trashed = false
            )

            SELECT
                f.id,
                f.name,
                f.s3_key,
                ft.folder_path
            FROM files f
            INNER JOIN folder_tree ft
                ON f.folder_id = ft.id
            WHERE f.is_trashed = false
        `;

        if (!files || files.length === 0) {
            return res.status(400).json({
                message: "This folder does not contain any files"
            });
        }

        console.log(`[ZIP] Found ${files.length} files`);

        // 7. Update access count
        await sql`
            UPDATE share_links
            SET access_count = access_count + 1
            WHERE id = ${shareLink.id}
        `;

        // 8. Create safe ZIP filename
        const safeFolderName = folder.name
            .replace(/[<>:"/\\|?*]/g, "_")
            .replace(/\s+/g, "_");

        // 9. Create ZIP archive
        archive = new ZipArchive({
            zlib: {
                level: 5
            }
        });

        // 10. Set response headers
        res.setHeader("Content-Type", "application/zip");

        res.setHeader(
            "Content-Disposition",
            `attachment; filename="${safeFolderName}.zip"`
        );

        res.setHeader("Cache-Control", "no-store");

        // 11. Handle archive errors
        archive.on("warning", (error) => {
            console.warn("[ZIP] Archive warning:", error);
        });

        archive.on("error", (error) => {
            console.error("[ZIP] Archive error:", error);

            if (!res.destroyed) {
                res.destroy(error);
            }
        });

        // Handle browser disconnect
        res.on("close", () => {
            if (!res.writableEnded && archive && !archive.destroyed) {
                console.log("[ZIP] Client disconnected");
                archive.destroy();
            }
        });

        // Start ZIP streaming
        archive.pipe(res);

        // 12. Download files from S3
        for (const file of files) {
            if (!file.s3_key) {
                console.warn(`[ZIP] Missing S3 key: ${file.name}`);
                continue;
            }

            if (res.destroyed) {
                throw new Error("Client disconnected");
            }

            console.log(`[ZIP] Downloading: ${file.name}`);

            try {
                const signedUrl = await getSignedFileUrl(file.s3_key);

                const response = await axios.get(signedUrl, {
                    responseType: "stream",
                    timeout: 0,
                    maxContentLength: Infinity,
                    maxBodyLength: Infinity
                });

                const fileStream = response.data;

                fileStream.on("error", (error) => {
                    console.error(
                        `[ZIP] File stream error (${file.name}):`,
                        error
                    );

                    if (archive && !archive.destroyed) {
                        archive.destroy(error);
                    }
                });

                const zipFilePath =
                    `${file.folder_path}/${file.name}`;

                archive.append(fileStream, {
                    name: zipFilePath
                });

                console.log(`[ZIP] Added: ${zipFilePath}`);

            } catch (error) {
                console.error(
                    `[ZIP] Failed to download ${file.name}:`,
                    error.message
                );

                throw error;
            }
        }

        // 13. Finalize ZIP
        await archive.finalize();

        console.log("[ZIP] Archive finalized successfully");

    } catch (error) {
        console.error("[ZIP] Download controller error:", error);

        if (archive && !archive.destroyed) {
            archive.destroy(error);
        }

        if (!res.headersSent) {
            return res.status(500).json({
                message: "Failed to download shared folder",
                error: error.message
            });
        }

        if (!res.destroyed) {
            res.destroy(error);
        }
    }
};





 

// Create share link
export const createShareLink = async (req, res) => {
  try {
    const resourceType =
      req.body.resource_type ?? req.body.resourceType;

    const resourceId =
      req.body.resource_id ?? req.body.resourceId;

    const {
      permission = "download",
      expires_at,
      expiresAt,
    } = req.body;

    const targetExpireAt = expires_at ?? expiresAt;
    const ownerId = req.user?.id;

    // Validate request
    if (!["file", "folder"].includes(resourceType)) {
      return res.status(400).json({
        error: "Resource type must be file or folder",
      });
    }

    if (!resourceId) {
      return res.status(400).json({
        error: "Resource ID is required",
      });
    }

    if (!ownerId) {
      return res.status(401).json({
        error: "User authentication required",
      });
    }

    if (!["view", "download"].includes(permission)) {
      return res.status(400).json({
        error: "Invalid permission",
      });
    }

    if (targetExpireAt) {
      const expiryDate = new Date(targetExpireAt);

      if (
        Number.isNaN(expiryDate.getTime()) ||
        expiryDate.getTime() <= Date.now()
      ) {
        return res.status(400).json({
          error: "Expiration date must be in the future",
        });
      }
    }

    // Find the requested resource
    let resource;

    if (resourceType === "folder") {
      [resource] = await sql`
        SELECT id
        FROM folders
        WHERE id = ${resourceId}
          AND owner_id = ${ownerId}
          AND is_trashed = false
      `;
    } else {
      [resource] = await sql`
        SELECT id
        FROM files
        WHERE id = ${resourceId}
          AND owner_id = ${ownerId}
          AND is_trashed = false
      `;
    }

    // Debug if resource is not found
    if (!resource) {
      console.error("Share resource not found:", {
        resourceType,
        resourceId,
        ownerId,
      });

      return res.status(404).json({
        error: "Resource not found. Check resource ID, ownership, and trash status.",
      });
    }

    // Check for an existing link for this resource
    const [existing] = await sql`
      SELECT *
      FROM share_links
      WHERE resource_id = ${resource.id}
        AND resource_type = ${resourceType}
        AND owner_id = ${ownerId}
      LIMIT 1
    `;

    if (existing) {
      const isExpired =
        existing.expires_at &&
        new Date(existing.expires_at).getTime() <= Date.now();

      if (isExpired) {
        await sql`
          DELETE FROM share_links
          WHERE id = ${existing.id}
        `;
      } else {
        return res.status(200).json({
          share_link: existing,
          is_existing: true,
        });
      }
    }

    // Generate a secure share token
    const token = crypto.randomBytes(20).toString("hex");

    const [shareLink] = await sql`
      INSERT INTO share_links (
        token,
        resource_type,
        resource_id,
        owner_id,
        permission,
        expires_at
      )
      VALUES (
        ${token},
        ${resourceType},
        ${resource.id},
        ${ownerId},
        ${permission},
        ${targetExpireAt ? new Date(targetExpireAt) : null}
      )
      RETURNING *
    `;

    return res.status(201).json({
      share_link: shareLink,
      is_existing: false,
    });
  } catch (error) {
    console.error("Create share link error:", error);

    return res.status(500).json({
      error: error.message || "Internal server error",
    });
  }
};

// fetch share link
export const getUsetShareLink = async (req, res) => {
  try {
    const activeShareLink = await sql`
      SELECT
        sl.*,
        CASE
          WHEN sl.resource_type = 'file' THEN
            json_build_object(
              'id', f.id,
              'name', f.name,
              'mime_type', f.mime_type,
              'size', f.size
            )
          WHEN sl.resource_type = 'folder' THEN
            json_build_object(
              'id', fo.id,
              'name', fo.name
            )
        END AS resource

      FROM share_links sl

      LEFT JOIN files f
        ON sl.resource_type = 'file'
        AND f.id = sl.resource_id
        AND f.is_trashed = false

      LEFT JOIN folders pf
        ON f.folder_id = pf.id

      LEFT JOIN folders fo
        ON sl.resource_type = 'folder'
        AND fo.id = sl.resource_id
        AND fo.is_trashed = false

      WHERE sl.owner_id = ${req.user.id}
        AND (
          (
            sl.resource_type = 'file'
            AND f.id IS NOT NULL
            AND (
              f.folder_id IS NULL
              OR pf.is_trashed = false
            )
          )
          OR
          (
            sl.resource_type = 'folder'
            AND fo.id IS NOT NULL
          )
        )

      ORDER BY sl.created_at DESC
    `;

    return res.status(200).json({share_links: activeShareLink});

  } catch (error) {
    return res.status(500).json({error: error.message || "Internal Server Error FROM Get Share Link"});
  }
};
// access share link (public api)

export const accessShareLink = async (req, res) => {
  try {
    const { token } = req.params;

    if (!token) {
      return res.status(400).json({ error: "Token not found" });
    }

    const [shareLink] = await sql`
      SELECT * FROM share_links WHERE token = ${token}
    `;

    if (!shareLink) {
      return res.status(404).json({ error: "Share link not found" });
    }

    if (
      shareLink.expires_at &&
      new Date() > new Date(shareLink.expires_at)
    ) {
      return res.status(401).json({
        error: "Share link has expired"
      });
    }

    const [owner] = await sql`
      SELECT id, name, email
      FROM users
      WHERE id = ${shareLink.owner_id}
    `;

    if (shareLink.resource_type === "file") {
      const [file] = await sql`
        SELECT * FROM files
        WHERE id = ${shareLink.resource_id}
      `;

      if (!file || file.is_trashed) {
        return res.status(404).json({
          error: "File no longer exists"
        });
      }

      if (file.folder_id) {
        const [parentFolder] = await sql`
          SELECT is_trashed
          FROM folders
          WHERE id = ${file.folder_id}
        `;

        if (!parentFolder || parentFolder.is_trashed) {
          return res.status(404).json({
            error: "File no longer exists"
          });
        }
      }

      const downloadUrl = await getSignedFileUrl(file.s3_key);

      return res.status(200).json({
        resource_type: "file",
        file,
        url: downloadUrl,
        permission: shareLink.permission,
        owner
      });
    }

    // Folder sharing
    const [folder] = await sql`
      SELECT * FROM folders
      WHERE id = ${shareLink.resource_id}
    `;

    if (!folder || folder.is_trashed) {
      return res.status(404).json({
        error: "Folder no longer exists"
      });
    }

    const [subFolders, files] = await Promise.all([
      sql`
        SELECT id, name, parent_id, created_at
        FROM folders
        WHERE parent_id = ${folder.id}
        AND is_trashed = false
      `,
      sql`
        SELECT *
        FROM files
        WHERE folder_id = ${folder.id}
        AND is_trashed = false
      `
    ]);

    // IMPORTANT: Do not use [filesWithUrl] here
    const filesWithUrl = await Promise.all(
      files.map(async (f) => ({
        ...f,
        url: await getSignedFileUrl(f.s3_key)
      }))
    );

    return res.status(200).json({
      resource_type: "folder",
      folder,
      subFolders,
      files: filesWithUrl,
      permission: shareLink.permission,
      owner
    });

  } catch (error) {
    console.error("Access Share Link Error:", error);

    return res.status(500).json({
      error: error.message || "Internal Server Error"
    });
  }
};

// delete share link
export const deleteShareLink = async (req,res) => {
    try {
        const [shareLink] = await sql `DELETE FROM share_links WHERE id = ${req.params.id} AND owner_id = ${req.user.id} RETURNING id`
        if (!shareLink) {
            return res.status(404).json({error:"share link not found"})
        }
        return res.status(201).json({message:"share link are now revoke successfully"})
    } catch (error) {
        return res.status(500).json({error:error.message || "Internal Server Error From Delete Share Link"})
    }
}
