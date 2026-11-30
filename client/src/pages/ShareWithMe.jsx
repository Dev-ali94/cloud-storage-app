
import {
  CloudUploadIcon,
  DownloadIcon,
  LockIcon,
  LucideFolder
} from 'lucide-react'

import React, { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import api from '../config/api'
import { Spinner } from '../components/ui/Spinner'
import { Button } from '../components/ui/Button'
import { formatBytes, getFileIcon } from '../assets/assets'

const ShareWithMe = () => {
  const { token } = useParams()

  const [data, setData] = useState(null)
  const [error, setError] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isDownloading, setIsDownloading] = useState(false)

  useEffect(() => {
    const fetchSharedItem = async () => {
      try {
        setIsLoading(true)
        setError(null)

        const res = await api.get(`/api/share/access/${token}`)
        setData(res.data)
      } catch (error) {
        setError(
          error.response?.data?.error || 'Unable to load shared item'
        )
      } finally {
        setIsLoading(false)
      }
    }

    fetchSharedItem()
  }, [token])

  // Download individual file or image
  const handleDownloadFile = async (url, fileName) => {
    try {
      if (!url) {
        throw new Error('Download URL is unavailable')
      }

      const response = await fetch(url)

      if (!response.ok) {
        throw new Error('Failed to download file')
      }

      const blob = await response.blob()
      const downloadUrl = window.URL.createObjectURL(blob)

      const link = document.createElement('a')
      link.href = downloadUrl
      link.download = fileName || 'download'
      
      document.body.appendChild(link)
      link.click()
      link.remove()

      // Give the browser time to start downloading
      setTimeout(() => {
        window.URL.revokeObjectURL(downloadUrl)
      }, 1000)

    } catch (error) {
      console.error('File Download Error:', error)
      alert('Unable to download file. Please try again.')
    }
  }

  // Download complete shared folder as ZIP
  const handleDownloadFolder = async () => {
    try {
      setIsDownloading(true)

      const response = await api.get(
        `/api/share/access/${token}/download`,
        {
          responseType: 'blob'
        }
      )

      const blob = new Blob([response.data], {
        type: 'application/zip'
      })

      const downloadUrl = window.URL.createObjectURL(blob)

      const link = document.createElement('a')
      link.href = downloadUrl
      link.download = `${data?.folder?.name || 'folder'}.zip`

      document.body.appendChild(link)
      link.click()
      link.remove()

      setTimeout(() => {
        window.URL.revokeObjectURL(downloadUrl)
      }, 1000)

    } catch (error) {
      console.error('Folder Download Error:', error)
      alert('Unable to download folder. Please try again.')
    } finally {
      setIsDownloading(false)
    }
  }

  const sharedFiles = Array.isArray(data?.files) ? data.files : []

  return (
    <div className='min-h-screen bg-[#0A0A0A] text-zinc-100 flex flex-col'>

      {/* Header */}
      <header className='h-16 border-b border-zinc-800 bg-zinc-900 px-6 flex items-center justify-between'>

        <Link to="/">
          <div className="h-16 px-7 flex items-center justify-start">
            <div className="flex items-center justify-start gap-2">
              <CloudUploadIcon className="w-7 h-7 text-[var(--text-secondary)]" />

              <h1 className="text-sm font-logo text-[var(--title-secondary)] font-base uppercase">
                Cloudee
              </h1>
            </div>
          </div>
        </Link>

        <Link
          className='px-4 py-2 bg-purple-600 rounded-xl hover:bg-zinc-800 hover:text-zinc-100 text-sm font-semibold hover:border hover:border-zinc-700 flex items-center justify-center'
          to="/login"
        >
          Login
        </Link>

      </header>

      <main className='flex-1'>

        {/* Loading */}
        {isLoading ? (

          <div className='flex flex-col items-center justify-center py-20 space-y-3'>
            <Spinner size='lg' className='text-purple-600' />

            <p className='text-sm text-zinc-200 font-medium'>
              Loading Shared Item...
            </p>
          </div>

        ) : error ? (

          /* Error */
          <div className='flex items-center justify-center py-20'>
            <div className='max-w-md w-full p-8 bg-zinc-900 border border-zinc-800 rounded-2xl text-center space-y-4'>

              <div className='size-12 rounded-full bg-red-500/30 text-red-600 flex items-center justify-center mx-auto border border-red-600'>
                <LockIcon className='size-5' />
              </div>

              <h3>Link Unavailable</h3>

              <p className='text-sm text-zinc-400'>
                {error}
              </p>

              <div className='pt-2'>
                <Link to="/">
                  <Button variant='secondary' size="sm">
                    Go To Home Page
                  </Button>
                </Link>
              </div>

            </div>
          </div>

        ) : data?.resource_type === "file" ? (

          /* Individual Shared File */
          <div className='flex items-center justify-center py-20 px-4'>

            <div className='max-w-xl space-y-6 w-full p-8 bg-zinc-900 border border-zinc-800 rounded-2xl text-center animate-fade-in'>

              <div className='w-20 h-20 rounded-3xl bg-zinc-800 border border-zinc-700 flex items-center justify-center mx-auto'>
                {getFileIcon(data.file?.mime_type, "size-10")}
              </div>

              <div>
                <h2 className='text-xl font-medium text-zinc-200 mb-1'>
                  {data.file?.name}
                </h2>

                <p className='text-sm text-zinc-400'>
                  {formatBytes(data.file?.size)} Shared By {data.owner?.name}
                </p>
              </div>

              {data.permission === "download" ? (

                <>
                  <div className='p-4 rounded-xl bg-zinc-800 border border-zinc-700 text-xs text-zinc-400 font-medium'>
                    This link grants{' '}
                    <span className='text-purple-500 font-semibold'>
                      download
                    </span>{' '}
                    permission.
                  </div>

                  <button
                    onClick={() =>
                      handleDownloadFile(data.url, data.file?.name)
                    }
                    className='inline-flex items-center justify-center gap-2 px-5 py-3 bg-purple-600 hover:bg-purple-700 text-white text-sm font-semibold rounded-xl transition'
                  >
                    <DownloadIcon className='size-4' />
                    Download File
                  </button>
                </>

              ) : (

                <div className='p-4 rounded-xl bg-zinc-800 border border-zinc-700 text-xs text-zinc-400 font-medium'>
                  This link grants view-only permission.
                </div>

              )}

            </div>
          </div>

        ) : data?.resource_type === "folder" ? (

          /* Shared Folder */
          <div className='flex items-center justify-center py-20 px-4'>

            <div className='max-w-2xl w-full p-8 bg-zinc-900 border border-zinc-800 rounded-3xl space-y-6'>

              {/* Folder Header */}
              <div className='flex items-center gap-3'>

                <div className='p-2 rounded-xl bg-purple-600/30 text-purple-500 border border-purple-500'>
                  <LucideFolder className='size-5 fill-purple-600' />
                </div>

                <div className="flex-1 min-w-0">

                  <h2 className='text-md font-semibold text-zinc-100'>
                    {data?.folder?.name}
                  </h2>

                  <p className='text-xs text-zinc-400'>
                    Shared Folder By {data?.owner?.name || "User"}
                  </p>

                </div>

                {/* Download Complete Folder */}
                {data?.permission === "download" && (

                  <button
                    onClick={handleDownloadFolder}
                    disabled={isDownloading}
                    className="inline-flex items-center gap-2 px-4 py-2.5 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white text-xs font-semibold rounded-xl transition shrink-0"
                  >
                    {isDownloading ? (
                      <Spinner size="sm" />
                    ) : (
                      <DownloadIcon className="size-4" />
                    )}

                    {isDownloading ? 'Downloading...' : 'Download Folder'}
                  </button>

                )}

              </div>

              {/* Folder Contents */}
              <div className='space-y-2'>

                <p className='text-xs font-semibold text-zinc-300 uppercase tracking-tight'>
                  Contents
                </p>

                {sharedFiles.length === 0 ? (

                  <div className='p-8 text-center bg-zinc-800 border border-zinc-700 rounded-xl text-xs text-zinc-400 font-medium'>
                    This Folder Is Empty
                  </div>

                ) : (

                  <div className='divide-y divide-zinc-900/30 bg-zinc-800 border border-zinc-700 rounded-xl overflow-hidden'>

                    {sharedFiles.map((f) => (

                      <div
                        key={f.id}
                        className='p-3.5 flex items-center justify-between hover:bg-zinc-900/30 transition'
                      >

                        <div className='flex items-center gap-3 min-w-0 pr-3'>

                          {getFileIcon(f.mime_type, "size-5 shrink-0")}

                          <p className='text-xs font-medium text-zinc-100 truncate'>
                            {f.name}
                          </p>

                          <p className='text-xs text-zinc-400 shrink-0'>
                            {formatBytes(f.size)}
                          </p>

                        </div>

                        {/* Download Individual Folder File */}
                        {data?.permission === "download" && f.url && (

                          <button
                            onClick={() => handleDownloadFile(f.url, f.name)}
                            className='inline-flex items-center gap-2 px-3 py-2 bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold rounded-lg transition shrink-0'
                          >
                            <DownloadIcon className='size-3' />
                            <span>Download</span>
                          </button>

                        )}

                      </div>

                    ))}

                  </div>

                )}

              </div>

            </div>
          </div>

        ) : null}

      </main>
    </div>
  )
}

export default ShareWithMe
