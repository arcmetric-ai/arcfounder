'use client'

import { useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import { Paperclip } from 'lucide-react'

export default function MediaUploader({ onUploadComplete }: { onUploadComplete: (url: string) => void }) {
    const [uploading, setUploading] = useState(false)
    const supabase = createClient()

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files || e.target.files.length === 0) return

        const file = e.target.files[0]
        setUploading(true)

        const fileExt = file.name.split('.').pop()
        const fileName = `${Math.random()}.${fileExt}`
        const filePath = `${fileName}`

        const { error: uploadError } = await supabase.storage
            .from('media')
            .upload(filePath, file)

        if (uploadError) {
            console.error('Error uploading file:', uploadError)
            alert('Error uploading file')
            setUploading(false)
            return
        }

        const { data: { publicUrl } } = supabase.storage
            .from('media')
            .getPublicUrl(filePath)

        onUploadComplete(publicUrl)
        setUploading(false)
    }

    return (
        <div className="relative">
            <input
                type="file"
                id="media-upload"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
                disabled={uploading}
            />
            <label
                htmlFor="media-upload"
                className={`cursor-pointer p-2 rounded-full hover:bg-gray-100 flex items-center justify-center transition-colors ${uploading ? 'opacity-50 cursor-not-allowed' : ''}`}
                title="Upload Image"
            >
                <Paperclip className="w-5 h-5 text-gray-500" />
            </label>
        </div>
    )
}
