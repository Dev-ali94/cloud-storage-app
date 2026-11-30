import { ChevronRight, HardDrive, Folder, PlusIcon, FolderPlusIcon, HardDriveIcon,Loader2Icon } from "lucide-react";
import React, { useRef, useState } from "react";
import { useApp } from "../../context/AppContext";
import { Link } from "react-router-dom";
import { Dropdown, DropdownItem } from "../ui/Dropdown";
import CreateFolder from '../folder/CreateFolder'
import { useDrive } from "../../hooks/useDrive";

const BreadCrumb = () => {
  const { breadcrumb } = useApp();
  const currentFolderId = breadcrumb[breadcrumb.length - 1]?.id ?? null;
  const [isCreateFolderOpen, setIsCreateFolderOpen] = useState(false);
  const { isUploading, uploadFiles } = useDrive()
  const fileRef = useRef();
  const handleFileSelect = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      uploadFiles(e.target.files, currentFolderId)
      e.target.value = ""
    }
  }
  return (
    <div className="w-full flex items-center justify-between mb-5">
      <div className="flex min-w-0 items-center gap-1 overflow-x-auto p-1 no-scrollbar">
        {breadcrumb.map((item, index) => {
          const isLast = index === breadcrumb.length - 1;
          const isRoot = index === 0;
          const path = item.id ? `/drive/${item.id}` : "/";

          return (
            <React.Fragment key={item.id || "root"}>
              {index > 0 && (
                <ChevronRight
                  className="mx-1 size-4 shrink-0 text-zinc-100"
                  strokeWidth={2.5}
                />
              )}

              <Link
                to={path}
                aria-current={isLast ? "page" : undefined}
                title={item.name}
                className={`
                    group flex shrink-0 items-center gap-2 rounded-xl
                    px-3 py-2.5 text-sm font-medium
                    transition-all duration-200 ease-out
                    ${isLast
                    ? "border border-zinc-800 bg-zinc-900/70 text-zinc-100"
                    : "border border-transparent text-zinc-200 hover:border-zinc-800 hover:bg-zinc-900/70 hover:text-purple-100"
                  }
                  `}
              >
                {isRoot ? (
                  <HardDrive
                    className={`size-[23px] shrink-0 transition-colors ${isLast
                        ? "text-purple-600"
                        : "text-purple-600 group-hover:text-purple-600"
                      }`}
                  />
                ) : (
                  <Folder
                    className={`size-[17px] shrink-0 transition-colors ${isLast
                        ? "fill-purple-600/30 text-purple-600"
                        : "text-zinc-100 group-hover:text-zinc-100"
                      }`}
                  />
                )}

                <span
                  className={`max-w-40 truncate uppercase ${isLast ? "font-semibold" : ""
                    }`}
                >
                  {isRoot ? "My Drive" : item.name}
                </span>
              </Link>
            </React.Fragment>
          );
        })}
      </div>
     
      <div className="flex items-center justify-between">
        <input
          ref={fileRef}
          type="file"
          multiple
          className="hidden"
          onChange={handleFileSelect}
        />

        <Dropdown
          trigger={
            <button
              type="button"
              disabled={isUploading}
              className="flex items-center justify-center gap-2 px-4 py-2
                  bg-purple-700 text-zinc-100 hover:bg-purple-800 
                  font-semibold text-sm rounded-lg transition-all
                  disabled:opacity-50 cursor-pointer"
            >
              {isUploading ? (
                <>
              <Loader2Icon className="animate-spin text-zinc-100 size-5"/>
              <span className="text-sm font-semibold text-zinc-100">Uploading....</span>
              </>
            ):(
            <>
            <PlusIcon className=" text-zinc-100 size-5" />
            <span className="text-sm font-semibold text-zinc-100">Add Item</span>
            </>
            ) }
              {/* New Item Button */}
     
            </button> 
          }
          align="right"
          className="w-40"
        >
          <DropdownItem
            icon={HardDriveIcon}
            onClick={() => fileRef.current?.click()}
          >
            Upload File
          </DropdownItem>

          <DropdownItem
            icon={FolderPlusIcon}
            onClick={() => setIsCreateFolderOpen(true)}
          >
            New Folder
          </DropdownItem>
        </Dropdown>
      </div>
     
      <CreateFolder isOpen={isCreateFolderOpen} onClose={() => setIsCreateFolderOpen(false)} />
    </div>
  );
};

export default BreadCrumb;