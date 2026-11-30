import toast from "react-hot-toast";
import { useApp } from "../context/AppContext";
import api from "../config/api";


export function useDrive() {
    const { setIsUploading, isUploading, setUploadProgress, uploadProgress, refreshUser, currentFolderId, fetchDriveContent } = useApp()
    const runAction = async (
  apiCall,
  successMsg,
  errorMsg,
  afterSuccess
) => {
  try {
    const res = await (
      typeof apiCall === "function" ? apiCall() : apiCall
    );

    if (afterSuccess) {
      await afterSuccess(res?.data);
    }

    if (successMsg) toast.success(successMsg);

    return true;
  } catch (error) {
    toast.error(
      error.response?.data?.error ||
      error.response?.data?.msg ||
      errorMsg
    );

    return false;
  }
};
    const uploadFiles = async (fileList, folder_id = null) => {
    if (!fileList?.length) return;
    setIsUploading(true);
    setUploadProgress(0);
    const totalSize = Array.from(fileList).reduce(
        (acc, file) => acc + (file.size || 0),
        0
    );

    const step = 92 / Math.max(12, totalSize / 409715.2);

    const interval = setInterval(() => {
        setUploadProgress((progress) =>
            progress >= 92 ? progress : Math.min(92, progress + step)
        );
    }, 100);

    const formData = new FormData();

    Array.from(fileList).forEach((file) => {
        formData.append("files", file);
    });

    if (folder_id) {
        formData.append("folder_id", folder_id);
    }

    try {
        const { data } = await api.post(
            "/api/files/upload",
            formData
        );

        setUploadProgress(100);

        toast.success(
            `${data?.files?.length ?? 0} file(s) uploaded successfully`
        );

        await fetchDriveContent(folder_id);
        await refreshUser();

    } catch (error) {
        console.error("File upload error:", error.response?.data || error);

        toast.error(
            error.response?.data?.error ||
            error.message ||
            "File upload failed"
        );

    } finally {
        clearInterval(interval);
        setIsUploading(false);
        setUploadProgress(0);
    }
};
    const renameItems = (item, newName) => {
        const isFolder = isFolderItem(item)
        const endPoint = isFolder ? "folders" : "files"
        const id = item.id || item

        return runAction(
            api.patch(`/api/${endPoint}/${id}/rename`, { name: newName }),
            `${isFolder ? "folders" : "files"} are renamed`,
            "Error renaming an item",
            () => fetchDriveContent()
        )
    }
    const createFolder = async (name, parent_id = currentFolderId) => {
        return runAction(
            () => api.post("/api/folders/create", {
                name: name.trim(),
                parent_id: parent_id ?? null,
            }),
            "Folder Created",
            "Error Creating Folder",
            () => fetchDriveContent(parent_id ?? null)
        );
    };
    const moveItem = (item, targetFolderId) => {
        const isFolder = isFolderItem(item)
        const endPoint = isFolder ? "folders" : "files"
        const payload = isFolder ? { target_parent: targetFolderId } : { target_folder: targetFolderId }
        const id = item.id || item
        return runAction(
            api.patch(`/api/${endPoint}/${id}/move`, payload),
            `${isFolder ? "folders" : "files"} are moved`, "Error moving an item",
            () => fetchDriveContent()
        )

    }
   const isFolderItem = (item) =>
  item?.item_type?.toLowerCase() === "folder";

const removeDriveItem = (item) => {
  const isFolder = isFolderItem(item);
  const endpoint = isFolder ? "folders" : "files";
  const id = typeof item === "object" ? item.id : item;

  console.log("Deleting:", {
    type: item?.item_type,
    url: `/api/${endpoint}/${id}`,
  });

  return runAction(
    api.delete(`/api/${endpoint}/${id}`),
    `${isFolder ? "Folder" : "File"} moved to trash`,
    "Error moving item to trash",
    () => fetchDriveContent()
  );
};
    const restoreItem = (item) => {
        const endPoint = isFolderItem(item) ? "folders" : "files"
        const id = item.id || item
        return runAction(
            api.post(`/api/${endPoint}/${id}/restore`),
            "item are restore ", "Error restore an item",
            () => fetchDriveContent()
        )
    }
    const permenantDeleteItem = (item) => {
  const isFolder = isFolderItem(item);
  const endpoint = isFolder ? "folders" : "files";
  const id = typeof item === "object" ? item.id : item;

  console.log("Permanent delete:", {
    item_type: item?.item_type,
    id,
    endpoint,
  });

  return runAction(
    api.delete(`/api/${endpoint}/${id}/delete`),
    `${isFolder ? "Folder" : "File"} permanently deleted`,
    "Error deleting an item",
    () => refreshUser()
  );
};
    return {
        uploadFiles,
        createFolder,
        moveItem,
        renameItems,
        restoreItem,
        permenantDeleteItem,
        removeDriveItem,
        isUploading,
        uploadProgress
    }
}