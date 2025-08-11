import React from 'react';
import { Trash2, Edit, PlusCircle, Save, XCircle, ArrowUp, ArrowDown } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import { useAdminContext } from '../components/AdminLayout';

const AdminGallery: React.FC = () => {
  const { galleryImages, refetchGallery } = useAdminContext();
  const [newImageUrl, setNewImageUrl] = React.useState('');
  const [newImageAlt, setNewImageAlt] = React.useState('A new crochet creation');
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [editingUrl, setEditingUrl] = React.useState('');

  const handleAddImage = async () => {
    if (newImageUrl.trim() !== '') {
      const maxPosition = galleryImages.reduce((max, img) => Math.max(img.position ?? -1, max), -1);
      const { error } = await supabase
        .from('gallery')
        .insert({ src: newImageUrl, alt: newImageAlt, position: maxPosition + 1 });

      if (error) {
        alert(`Error adding image: ${error.message}`);
      } else {
        setNewImageUrl('');
        setNewImageAlt('A new crochet creation');
        refetchGallery();
      }
    }
  };

  const handleRemoveImage = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this image?')) {
      const { error } = await supabase.from('gallery').delete().eq('id', id);
      if (error) {
        alert(`Error deleting image: ${error.message}`);
      } else {
        refetchGallery();
      }
    }
  };

  const handleEditImage = (id: string, src: string) => {
    setEditingId(id);
    setEditingUrl(src);
  };

  const handleSaveImage = async (id: string) => {
    const { error } = await supabase.from('gallery').update({ src: editingUrl }).eq('id', id);
    if (error) {
      alert(`Error saving image: ${error.message}`);
    } else {
      setEditingId(null);
      setEditingUrl('');
      refetchGallery();
    }
  };

  const handleMoveImage = async (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === galleryImages.length - 1) return;

    const newImages = [...galleryImages];
    const itemToMove = newImages[index];
    const swapIndex = direction === 'up' ? index - 1 : index + 1;

    newImages[index] = newImages[swapIndex];
    newImages[swapIndex] = itemToMove;

    const upsertData = newImages.map((img, i) => ({
      id: img.id,
      src: img.src,
      alt: img.alt,
      position: i,
    }));

    const { error } = await supabase.from('gallery').upsert(upsertData);

    if (error) {
      alert(`Error reordering images: ${error.message}`);
    } else {
      refetchGallery();
    }
  };

  return (
    <div className="max-w-5xl mx-auto">
        <div className="mb-6 border-b pb-4">
          <h1 className="text-3xl font-bold text-gray-900 font-header">Gallery Management</h1>
          <p className="text-gray-600 mt-1">Add, remove, and reorder images in your website's gallery.</p>
        </div>

        <div className="mb-8 p-6 border rounded-lg bg-white shadow-sm">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Add New Gallery Image</h2>
          <div className="flex flex-col sm:flex-row gap-4">
            <input
              type="text"
              value={newImageUrl}
              onChange={(e) => setNewImageUrl(e.target.value)}
              placeholder="Enter new image URL"
              className="flex-grow px-3 py-2 text-gray-900 border border-gray-300 rounded-md shadow-sm focus:ring-pink-500 focus:border-pink-500"
            />
            <button
              onClick={handleAddImage}
              className="flex items-center justify-center px-4 py-2 font-semibold text-white bg-green-500 rounded-md hover:bg-green-600"
            >
              <PlusCircle className="w-5 h-5 mr-2" />
              Add Image
            </button>
          </div>
        </div>

        <div>
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Current Gallery Images</h2>
          <div className="space-y-4">
            {galleryImages.map((image, index) => (
              <div key={image.id} className="flex flex-col sm:flex-row items-center gap-4 p-4 bg-white rounded-lg border shadow-sm">
                <img src={image.src} alt={image.alt} className="w-20 h-20 object-cover rounded-md" />
                <div className="flex-grow">
                  {editingId === image.id ? (
                    <input
                      type="text"
                      value={editingUrl}
                      onChange={(e) => setEditingUrl(e.target.value)}
                      className="w-full px-3 py-2 text-gray-900 border border-gray-300 rounded-md"
                    />
                  ) : (
                    <p className="text-sm text-gray-700 break-all">{image.src}</p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex flex-col">
                    <button onClick={() => handleMoveImage(index, 'up')} disabled={index === 0} className="p-1 text-gray-500 hover:text-gray-800 disabled:opacity-30"><ArrowUp size={16} /></button>
                    <button onClick={() => handleMoveImage(index, 'down')} disabled={index === galleryImages.length - 1} className="p-1 text-gray-500 hover:text-gray-800 disabled:opacity-30"><ArrowDown size={16} /></button>
                  </div>
                  <div className="flex gap-1">
                    {editingId === image.id ? (
                      <>
                        <button onClick={() => handleSaveImage(image.id)} className="p-2 text-green-600 hover:text-green-800"><Save /></button>
                        <button onClick={() => setEditingId(null)} className="p-2 text-gray-600 hover:text-gray-800"><XCircle /></button>
                      </>
                    ) : (
                      <button onClick={() => handleEditImage(image.id, image.src)} className="p-2 text-blue-600 hover:text-blue-800"><Edit /></button>
                    )}
                    <button onClick={() => handleRemoveImage(image.id)} className="p-2 text-red-600 hover:text-red-800"><Trash2 /></button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
    </div>
  );
};

export default AdminGallery;
