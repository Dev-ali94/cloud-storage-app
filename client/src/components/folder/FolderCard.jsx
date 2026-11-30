import { LucideFolder, MoreVerticalIcon } from 'lucide-react'
import {ItemDropdown} from "../ui/ItemDropdown"

const FolderCard = ({folder,onClick,onShare,onRename,onMove,onDelete}) => {
  return (
    <div onClick={()=>onClick(folder)} className='group relative bg-zinc-900/70 border border-zinc-800 hover:border-purple-600 rounded-2xl p-4 transition-all duration-300 cursor-pointer flex items-center justify-between'>
       <div className='flex items-center gap-3 min-w-0 pr-2'>
          <div className='group p-2.5 rounded-xl bg-purple-600/10 text-purple-600 shrink-0 border border-purple-600/30'>
            <LucideFolder className='size-6  fill-purple-600/30'/>
          </div>
          <h4 className='text-sm font-medium text-zinc-100 truncate group-hover:text-zinc-300 transition-colors' title={folder.name}>{folder.name}</h4>
       </div>
        <ItemDropdown item={folder} onShare={onShare} onDelete={onDelete} onMove={onMove} onRename={onRename}/>
    </div>
  )
}

export default FolderCard