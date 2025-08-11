import React, { useState, useRef, useEffect } from 'react';
    import { Product, Review, ContentBlock } from '../types';
    import { PlusCircle, Trash2, Save, X, Edit, Home as HomeIcon, ArrowUp, ArrowDown, Plus, FileText, Image as ImageIcon, Film } from 'lucide-react';
    import ReactQuill from 'react-quill';
    import 'react-quill/dist/quill.snow.css';
    import { supabase } from '../lib/supabaseClient';
    import { useAdminContext } from '../components/AdminLayout';

    interface DescriptionEditorProps {
      value: ContentBlock[];
      onChange: (value: ContentBlock[]) => void;
    }

    const DescriptionEditor: React.FC<DescriptionEditorProps> = ({ value, onChange }) => {
      const handleBlockChange = (index: number, field: 'content' | 'src' | 'alt', fieldValue: string) => {
        const newBlocks = [...value];
        const block = { ...newBlocks[index] };
        
        if (block.type === 'text' && field === 'content') {
          block.content = fieldValue;
        } else if ((block.type === 'image' || block.type === 'gif') && (field === 'src' || field === 'alt')) {
          block[field] = fieldValue;
        }
        
        newBlocks[index] = block;
        onChange(newBlocks);
      };

      const addBlock = (type: 'text' | 'image' | 'gif') => {
        const newBlock: ContentBlock = {
          id: `block-${Date.now()}`,
          type,
          ...(type === 'text' ? { content: '' } : { src: '', alt: '' }),
        };
        onChange([...value, newBlock]);
      };

      const removeBlock = (index: number) => {
        const newBlocks = value.filter((_, i) => i !== index);
        onChange(newBlocks);
      };

      const reorderBlock = (index: number, direction: 'up' | 'down') => {
        const newBlocks = [...value];
        const newIndex = direction === 'up' ? index - 1 : index + 1;
        if (newIndex < 0 || newIndex >= newBlocks.length) return;
        const [movedItem] = newBlocks.splice(index, 1);
        newBlocks.splice(newIndex, 0, movedItem);
        onChange(newBlocks);
      };

      return (
        <details className="bg-white p-4 rounded-lg border" open>
          <summary className="font-semibold text-lg cursor-pointer">Product Description</summary>
          <div className="mt-4 space-y-4">
            {value.map((block, index) => (
              <div key={block.id} className="p-4 border rounded-lg bg-gray-50/80 relative group">
                <div className="absolute top-3 right-3 flex items-center gap-1 bg-white/80 backdrop-blur-sm rounded-full border px-2 py-1 shadow-sm opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => reorderBlock(index, 'up')} disabled={index === 0} className="p-1.5 text-gray-500 hover:bg-gray-200 rounded-full disabled:opacity-50"><ArrowUp size={16} /></button>
                  <button onClick={() => reorderBlock(index, 'down')} disabled={index === value.length - 1} className="p-1.5 text-gray-500 hover:bg-gray-200 rounded-full disabled:opacity-50"><ArrowDown size={16} /></button>
                  <button onClick={() => removeBlock(index)} className="p-1.5 text-red-500 hover:bg-red-100 rounded-full"><Trash2 size={16} /></button>
                </div>
                
                {block.type === 'text' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Text Block</label>
                    <ReactQuill theme="snow" value={block.content} onChange={content => handleBlockChange(index, 'content', content)} />
                  </div>
                )}
                {(block.type === 'image' || block.type === 'gif') && (
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">{block.type === 'image' ? 'Image' : 'GIF'} Block</label>
                    <input type="text" value={block.src} onChange={e => handleBlockChange(index, 'src', e.target.value)} placeholder="URL (e.g., https://...)" className="w-full px-3 py-2 border border-gray-300 rounded-md" />
                    <input type="text" value={block.alt} onChange={e => handleBlockChange(index, 'alt', e.target.value)} placeholder="Alt Text (for accessibility)" className="w-full px-3 py-2 border border-gray-300 rounded-md" />
                    {block.src && <img src={block.src} alt={block.alt} className="mt-2 rounded-md max-h-48 border bg-white p-1" />}
                  </div>
                )}
              </div>
            ))}
          </div>
          <div className="mt-4 flex items-center gap-3 border-t pt-4">
            <span className="text-sm font-medium text-gray-600">Add block:</span>
            <button onClick={() => addBlock('text')} className="flex items-center gap-2 text-sm px-3 py-1.5 bg-gray-100 hover:bg-gray-200 rounded-md text-gray-700 font-semibold"><FileText size={16} /> Text</button>
            <button onClick={() => addBlock('image')} className="flex items-center gap-2 text-sm px-3 py-1.5 bg-gray-100 hover:bg-gray-200 rounded-md text-gray-700 font-semibold"><ImageIcon size={16} /> Image</button>
            <button onClick={() => addBlock('gif')} className="flex items-center gap-2 text-sm px-3 py-1.5 bg-gray-100 hover:bg-gray-200 rounded-md text-gray-700 font-semibold"><Film size={16} /> GIF</button>
          </div>
        </details>
      );
    };

    const AdminProducts: React.FC = () => {
      const { products, setProducts } = useAdminContext();
      const [isAdding, setIsAdding] = useState(false);
      const [editingProduct, setEditingProduct] = useState<Product | null>(null);
      const [newProduct, setNewProduct] = useState<Omit<Product, 'id' | 'rating' | 'reviewCount' | 'reviews' | 'created_at'>>({
        name: '',
        price: 0,
        originalPrice: undefined,
        description: [{ type: 'text', content: '', id: `new-${Date.now()}` }],
        images: [''],
        colors: [{ name: 'Default', hex: '#FFFFFF' }],
        details: [''],
        showOnHomepage: false,
      });

      const editFormRef = useRef<HTMLDivElement>(null);

      useEffect(() => {
        if (editingProduct) {
          editFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, [editingProduct]);

      const handleSaveNewProduct = async () => {
        if (newProduct.name && newProduct.price > 0) {
          const insertPayload = {
            id: newProduct.name.toLowerCase().replace(/\s+/g, '-') + '-' + Date.now(),
            name: newProduct.name,
            price: newProduct.price,
            original_price: newProduct.originalPrice,
            description: newProduct.description,
            images: newProduct.images,
            colors: newProduct.colors,
            details: newProduct.details,
            show_on_homepage: newProduct.showOnHomepage,
            rating: 0,
            review_count: 0,
            reviews: [],
          };

          const { data, error } = await supabase
            .from('products')
            .insert(insertPayload)
            .select()
            .single();

          if (error) {
            console.error('Error creating product:', error);
            alert(`Error: ${error.message}`);
            return;
          }

          if (data) {
            const newProductData: Product = {
              id: data.id,
              name: data.name,
              price: data.price,
              originalPrice: data.original_price,
              description: data.description,
              images: data.images,
              colors: data.colors,
              details: data.details,
              reviews: data.reviews,
              showOnHomepage: data.show_on_homepage,
              rating: data.rating,
              reviewCount: data.review_count,
              created_at: data.created_at,
            };
            setProducts(prev => [...prev, newProductData]);
            setIsAdding(false);
            setNewProduct({ name: '', price: 0, originalPrice: undefined, description: [{ type: 'text', content: '', id: `new-${Date.now()}` }], images: [''], colors: [{ name: 'Default', hex: '#FFFFFF' }], details: [''], showOnHomepage: false });
          }
        }
      };

      const handleEditClick = (product: Product) => {
        let descriptionAsBlocks: ContentBlock[];

        if (typeof (product.description as any) === 'string' || !Array.isArray(product.description)) {
          descriptionAsBlocks = [{ type: 'text', content: (product.description as any) || '', id: `migrated-${product.id}` }];
        } else {
          descriptionAsBlocks = product.description;
        }

        setEditingProduct({ 
          ...product,
          description: descriptionAsBlocks 
        });
        setIsAdding(false);
      };

      const handleCancelEdit = () => setEditingProduct(null);

      const handleUpdateProduct = async () => {
        if (!editingProduct) return;

        const totalRating = editingProduct.reviews.reduce((sum, review) => sum + review.rating, 0);
        const newRating = editingProduct.reviews.length > 0 ? totalRating / editingProduct.reviews.length : 0;
        
        const updatePayload = {
          name: editingProduct.name,
          price: editingProduct.price,
          original_price: editingProduct.originalPrice,
          description: editingProduct.description,
          images: editingProduct.images,
          colors: editingProduct.colors,
          details: editingProduct.details,
          reviews: editingProduct.reviews,
          show_on_homepage: editingProduct.showOnHomepage,
          rating: parseFloat(newRating.toFixed(2)),
          review_count: editingProduct.reviews.length,
        };

        const { data, error } = await supabase
          .from('products')
          .update(updatePayload)
          .eq('id', editingProduct.id)
          .select()
          .single();

        if (error) {
          console.error('Error updating product:', error);
          alert(`Error: ${error.message}`);
          return;
        }

        if (data) {
          const updatedProduct: Product = {
            id: data.id,
            name: data.name,
            price: data.price,
            originalPrice: data.original_price,
            description: data.description,
            images: data.images,
            colors: data.colors,
            details: data.details,
            reviews: data.reviews,
            showOnHomepage: data.show_on_homepage,
            rating: data.rating,
            reviewCount: data.review_count,
            created_at: data.created_at,
          };
          setProducts(products.map(p => p.id === updatedProduct.id ? updatedProduct : p));
          setEditingProduct(null);
        }
      };

      const handleEditingFieldChange = (field: keyof Product, value: any) => {
        if (!editingProduct) return;
        setEditingProduct(prev => prev ? { ...prev, [field]: value } : null);
      };

      const handleDynamicListChange = (field: 'images' | 'details', index: number, value: string) => {
        if (!editingProduct) return;
        const list = [...editingProduct[field]];
        list[index] = value;
        handleEditingFieldChange(field, list);
      };
      
      const handleColorChange = (index: number, key: 'name' | 'hex', value: string) => {
        if (!editingProduct) return;
        const colors = [...editingProduct.colors];
        colors[index] = { ...colors[index], [key]: value };
        handleEditingFieldChange('colors', colors);
      };

      const handleReviewChange = (index: number, field: keyof Review, value: string | number) => {
        if (!editingProduct) return;
        const reviews = [...editingProduct.reviews];
        reviews[index] = { ...reviews[index], [field]: value };
        handleEditingFieldChange('reviews', reviews);
      };

      const handleRemoveDynamicListItem = (field: 'images' | 'details' | 'colors' | 'reviews', index: number) => {
        if (!editingProduct) return;
        const list = [...(editingProduct[field] as any[])];
        list.splice(index, 1);
        handleEditingFieldChange(field, list);
      };

      const handleAddDynamicListItem = (field: 'images' | 'details' | 'colors' | 'reviews') => {
        if (!editingProduct) return;
        const list = [...(editingProduct[field] as any[])];
        if (field === 'colors') {
          list.push({ name: 'New Color', hex: '#000000' });
        } else if (field === 'reviews') {
          list.push({ id: Date.now(), author: '', rating: 5, text: '', date: new Date().toISOString().split('T')[0] });
        } else {
          list.push('');
        }
        handleEditingFieldChange(field, list);
      };

      const handleReorder = (field: 'images' | 'details' | 'colors' | 'reviews', index: number, direction: 'up' | 'down') => {
        if (!editingProduct) return;
        const list = [...(editingProduct[field] as any[])];
        const newIndex = direction === 'up' ? index - 1 : index + 1;
        if (newIndex < 0 || newIndex >= list.length) return;
        const [movedItem] = list.splice(index, 1);
        list.splice(newIndex, 0, movedItem);
        handleEditingFieldChange(field, list);
      };

      const handleDeleteProduct = async (id: string) => {
        if (window.confirm('Are you sure you want to delete this product?')) {
          const { error } = await supabase
            .from('products')
            .delete()
            .eq('id', id);

          if (error) {
            console.error('Error deleting product:', error);
            alert(`Error: ${error.message}`);
            return;
          }
          setProducts(products.filter(p => p.id !== id));
        }
      };

      const renderProductForm = (productData: any, isEditing: boolean) => {
        const setData = isEditing 
          ? (field: keyof Product, value: any) => handleEditingFieldChange(field, value) 
          : (field: keyof Omit<Product, 'id' | 'rating' | 'reviewCount' | 'reviews' | 'created_at'>, value: any) => setNewProduct(p => ({ ...p, [field]: value }));
        const data = isEditing ? editingProduct : newProduct;

        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700">Product Name</label>
              <input type="text" value={data.name} onChange={e => setData('name', e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Price</label>
              <input type="number" value={data.price} onChange={e => setData('price', parseFloat(e.target.value) || 0)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Original Price (Optional)</label>
              <input type="number" value={data.originalPrice || ''} onChange={e => setData('originalPrice', parseFloat(e.target.value) || undefined)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm" placeholder="e.g., 30.00" />
            </div>
            <div className="md:col-span-2">
              <DescriptionEditor 
                value={data.description} 
                onChange={newValue => setData('description', newValue)} 
              />
            </div>
            <div className="md:col-span-2 flex items-center gap-3 p-3 bg-gray-50 rounded-md border">
              <input
                type="checkbox"
                id={`showOnHomepage-${isEditing ? 'edit' : 'add'}`}
                checked={!!data.showOnHomepage}
                onChange={e => setData('showOnHomepage', e.target.checked)}
                className="h-5 w-5 text-pink-600 border-gray-300 rounded focus:ring-pink-500"
              />
              <div>
                <label htmlFor={`showOnHomepage-${isEditing ? 'edit' : 'add'}`} className="font-medium text-gray-700">Show on Homepage</label>
                <p className="text-sm text-gray-500">Feature this product in the "Shop Sadie's Creations" section.</p>
              </div>
            </div>
          </div>
        );
      };

      const renderListEditor = (title: string, field: 'images' | 'details' | 'colors' | 'reviews') => {
        if (!editingProduct) return null;
        const list = editingProduct[field] as any[];

        return (
          <details className="bg-white p-4 rounded-lg border" open>
            <summary className="font-semibold text-lg cursor-pointer">{title}</summary>
            <div className="mt-4 space-y-3">
              {list.map((item, index) => (
                <div key={index} className="flex items-start gap-2 p-3 bg-gray-50 rounded-md border">
                  <div className="flex-grow">
                    {field === 'images' && <input type="text" value={item} onChange={e => handleDynamicListChange('images', index, e.target.value)} placeholder="https://..." className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm" />}
                    {field === 'details' && <input type="text" value={item} onChange={e => handleDynamicListChange('details', index, e.target.value)} placeholder="Feature or detail" className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm" />}
                    {field === 'colors' && (
                      <div className="flex items-center gap-2">
                        <input type="text" value={item.name} onChange={e => handleColorChange(index, 'name', e.target.value)} placeholder="Color Name" className="w-1/2 px-2 py-1 border border-gray-300 rounded-md" />
                        <input type="text" value={item.hex} onChange={e => handleColorChange(index, 'hex', e.target.value)} placeholder="#FFFFFF" className="w-1/2 px-2 py-1 border border-gray-300 rounded-md" />
                        <div className="w-8 h-8 rounded border" style={{ backgroundColor: item.hex }}></div>
                      </div>
                    )}
                    {field === 'reviews' && (
                      <div className="space-y-2">
                        <input type="text" value={item.author} onChange={e => handleReviewChange(index, 'author', e.target.value)} placeholder="Author" className="w-full px-2 py-1 border border-gray-300 rounded-md" />
                        <textarea value={item.text} onChange={e => handleReviewChange(index, 'text', e.target.value)} placeholder="Review text" className="w-full px-2 py-1 border border-gray-300 rounded-md" rows={2}></textarea>
                        <div className="flex gap-4">
                          <input type="number" value={item.rating} onChange={e => handleReviewChange(index, 'rating', parseInt(e.target.value))} placeholder="Rating (1-5)" className="w-1/2 px-2 py-1 border border-gray-300 rounded-md" min="1" max="5" />
                          <input type="date" value={item.date} onChange={e => handleReviewChange(index, 'date', e.target.value)} className="w-1/2 px-2 py-1 border border-gray-300 rounded-md" />
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col gap-1">
                    <button onClick={() => handleReorder(field, index, 'up')} disabled={index === 0} className="p-1.5 text-gray-500 hover:bg-gray-200 rounded-full disabled:opacity-50 disabled:cursor-not-allowed"><ArrowUp size={16} /></button>
                    <button onClick={() => handleReorder(field, index, 'down')} disabled={index === list.length - 1} className="p-1.5 text-gray-500 hover:bg-gray-200 rounded-full disabled:opacity-50 disabled:cursor-not-allowed"><ArrowDown size={16} /></button>
                  </div>
                  <button onClick={() => handleRemoveDynamicListItem(field, index)} className="p-2 text-red-500 hover:bg-red-100 rounded-full self-center"><Trash2 size={18} /></button>
                </div>
              ))}
              <button onClick={() => handleAddDynamicListItem(field)} className="mt-2 flex items-center gap-2 text-sm text-pink-600 hover:underline">
                <Plus size={16} /> Add {title.slice(0, -1)}
              </button>
            </div>
          </details>
        );
      };

      return (
        <div className="max-w-6xl mx-auto">
          <div className="flex justify-between items-center mb-6 border-b pb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 font-header">Product Management</h1>
              <p className="text-gray-600 mt-1">Add, edit, or remove products from your shop.</p>
            </div>
            {!isAdding && !editingProduct && (
              <button onClick={() => { setIsAdding(true); setEditingProduct(null); }} className="flex items-center justify-center px-4 py-2 font-semibold text-white bg-pink-500 rounded-md hover:bg-pink-600">
                <PlusCircle className="w-5 h-5 mr-2" /> Add Product
              </button>
            )}
          </div>

          {isAdding && (
            <div className="mb-8 p-6 border rounded-lg bg-white shadow-sm">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">Add New Product</h2>
              {renderProductForm(newProduct, false)}
              <div className="flex justify-end gap-4 mt-6">
                <button onClick={() => setIsAdding(false)} className="flex items-center px-4 py-2 font-semibold text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300"><X size={18} className="mr-2" />Cancel</button>
                <button onClick={handleSaveNewProduct} className="flex items-center px-4 py-2 font-semibold text-white bg-green-600 rounded-md hover:bg-green-700"><Save size={18} className="mr-2" />Save Product</button>
              </div>
            </div>
          )}

          {editingProduct && (
            <div ref={editFormRef} className="mb-8 p-6 border-2 border-pink-500 rounded-lg bg-pink-50">
              <h2 className="text-2xl font-semibold text-gray-800 mb-6">Editing: {editingProduct.name}</h2>
              <div className="space-y-6">
                {renderProductForm(editingProduct, true)}
                {renderListEditor('Images', 'images')}
                {renderListEditor('Colors', 'colors')}
                {renderListEditor('Details', 'details')}
                {renderListEditor('Reviews', 'reviews')}
              </div>
              <div className="flex justify-end gap-4 mt-8 border-t pt-6">
                <button onClick={handleCancelEdit} className="flex items-center px-4 py-2 font-semibold text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300"><X size={18} className="mr-2" />Cancel</button>
                <button onClick={handleUpdateProduct} className="flex items-center px-4 py-2 font-semibold text-white bg-green-600 rounded-md hover:bg-green-700"><Save size={18} className="mr-2" />Save Changes</button>
              </div>
            </div>
          )}

          <div className={editingProduct || isAdding ? 'opacity-40 pointer-events-none' : ''}>
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Current Products</h2>
            <div className="space-y-4">
              {products.map(product => (
                <div key={product.id} className="flex items-center gap-4 p-4 bg-white rounded-lg border shadow-sm">
                  <img src={product.images[0]} alt={product.name} className="w-20 h-20 object-cover rounded-md" />
                  <div className="flex-grow">
                    <p className="font-bold text-gray-800">{product.name}</p>
                    <p className="text-sm text-gray-600">
                      {product.originalPrice && product.originalPrice > product.price && (
                        <span className="line-through mr-2 text-gray-500">${product.originalPrice.toFixed(2)}</span>
                      )}
                      <span className="font-semibold text-gray-800">${product.price.toFixed(2)}</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    {product.showOnHomepage && (
                      <div className="flex items-center gap-1 text-xs font-medium bg-green-100 text-green-800 px-2.5 py-1 rounded-full">
                        <HomeIcon size={12} />
                        <span>Homepage</span>
                      </div>
                    )}
                    <button onClick={() => handleEditClick(product)} className="p-2 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-full"><Edit size={18} /></button>
                    <button onClick={() => handleDeleteProduct(product.id)} className="p-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-full"><Trash2 size={18} /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      );
    };

    export default AdminProducts;
