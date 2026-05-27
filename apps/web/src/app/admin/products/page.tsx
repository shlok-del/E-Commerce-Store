'use client';

import React, { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Plus, Pencil, Trash2, Image as ImageIcon, ToggleLeft, ToggleRight, Check, X, ShieldAlert } from 'lucide-react';
import { api } from '../../../lib/api';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { Dialog } from '../../../components/ui/Dialog';
import { ConfirmModal } from '../../../components/ui/ConfirmModal';
import { Skeleton } from '../../../components/ui/Skeleton';
import { toast } from '../../../store/toastStore';
import { productSchema } from '@store/validators';
import { ZodError } from 'zod';
import { Product } from '@store/types';

export default function AdminProductsPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null);
  const [uploadingProductId, setUploadingProductId] = useState<string | null>(null);

  // Form State
  const [formFields, setFormFields] = useState({
    name: '',
    slug: '',
    description: '',
    price: '',
    stock: '',
    category: 'electronics',
    isActive: true,
  });

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // 1. Fetch Product List
  const { data: productsRes, isLoading, refetch } = useQuery({
    queryKey: ['admin-products'],
    queryFn: () => api.products.list({ limit: 100 }), // retrieve large catalog list for admin panel
  });

  const products = productsRes?.data || [];

  // Create Product Mutation
  const createMutation = useMutation({
    mutationFn: (data: any) => api.products.create(data),
    onSuccess: () => {
      toast.success('Product created successfully!');
      setIsModalOpen(false);
      refetch();
    },
    onError: (err: any) => {
      toast.error(err.message || 'Failed to create product.');
    },
  });

  // Update Product Mutation
  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => api.products.update(id, data),
    onSuccess: () => {
      toast.success('Product updated successfully!');
      setIsModalOpen(false);
      refetch();
    },
    onError: (err: any) => {
      toast.error(err.message || 'Failed to update product.');
    },
  });

  // Deactivate/Delete Mutation
  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.products.delete(id),
    onSuccess: () => {
      toast.success('Product status deactivated successfully.');
      setIsConfirmOpen(false);
      refetch();
    },
    onError: (err: any) => {
      toast.error(err.message || 'Failed to deactivate product.');
      setIsConfirmOpen(false);
    },
  });

  const handleOpenAdd = () => {
    setEditingProduct(null);
    setFormFields({
      name: '',
      slug: '',
      description: '',
      price: '',
      stock: '',
      category: 'electronics',
      isActive: true,
    });
    setFormErrors({});
    setIsModalOpen(true);
  };

  const handleOpenEdit = (product: Product) => {
    setEditingProduct(product);
    setFormFields({
      name: product.name,
      slug: product.slug,
      description: product.description,
      price: String(product.price),
      stock: String(product.stock),
      category: product.category,
      isActive: product.isActive,
    });
    setFormErrors({});
    setIsModalOpen(true);
  };

  const handleOpenDelete = (product: Product) => {
    setDeletingProduct(product);
    setIsConfirmOpen(true);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormFields((prev) => {
      const updated = { ...prev, [name]: value };
      // Generate slug automatically on name changes when adding new products
      if (name === 'name' && !editingProduct) {
        updated.slug = value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
      }
      return updated;
    });
    
    if (formErrors[name]) {
      setFormErrors((prev) => {
        const copy = { ...prev };
        delete copy[name];
        return copy;
      });
    }
  };

  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = e.target;
    setFormFields((prev) => ({ ...prev, [name]: checked }));
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormErrors({});

    try {
      const parsedData = {
        name: formFields.name,
        slug: formFields.slug,
        description: formFields.description,
        price: parseFloat(formFields.price),
        stock: parseInt(formFields.stock),
        category: formFields.category,
        isActive: formFields.isActive,
        images: editingProduct?.images || ['https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=600'],
      };

      // Zod Validation
      productSchema.parse(parsedData);

      if (editingProduct) {
        updateMutation.mutate({ id: editingProduct.id, data: parsedData });
      } else {
        createMutation.mutate(parsedData);
      }
    } catch (err: any) {
      if (err instanceof ZodError) {
        const errors: Record<string, string> = {};
        err.errors.forEach((e) => {
          errors[e.path[0] as string] = e.message;
        });
        setFormErrors(errors);
      } else {
        toast.error(err.message || 'Form submission failed.');
      }
    }
  };

  const handleConfirmDelete = () => {
    if (deletingProduct) {
      deleteMutation.mutate(deletingProduct.id);
    }
  };

  const handleImageUpload = async (productId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploadingProductId(productId);
    const formData = new FormData();
    formData.append('image', files[0]);

    try {
      await api.products.uploadImage(productId, formData);
      toast.success('Image uploaded successfully!');
      refetch();
    } catch (err: any) {
      toast.error(err.message || 'Failed to upload image.');
    } finally {
      setUploadingProductId(null);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      <div className="flex items-center justify-between border-b pb-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Products</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage catalog inventory, deactivations and uploads.</p>
        </div>
        <Button variant="primary" onClick={handleOpenAdd} className="rounded-xl flex items-center gap-2">
          <Plus className="h-4 w-4" /> Add Product
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-20 w-full rounded-2xl" />
          <Skeleton className="h-20 w-full rounded-2xl" />
        </div>
      ) : (
        <div className="border rounded-2xl overflow-hidden bg-card glass shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-100/50 dark:bg-slate-900/50 border-b text-xs uppercase font-bold text-muted-foreground">
                  <th className="p-4">Image</th>
                  <th className="p-4">Name</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Price</th>
                  <th className="p-4">Stock</th>
                  <th className="p-4 text-center">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y text-sm">
                {products.map((prod: any) => (
                  <tr key={prod.id} className="hover:bg-black/5 dark:hover:bg-white/5 transition-colors font-medium">
                    <td className="p-4">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={prod.images[0] || 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=80'}
                        alt=""
                        className="h-10 w-10 object-cover rounded-lg border bg-slate-100"
                      />
                    </td>
                    <td className="p-4 max-w-[200px] truncate">{prod.name}</td>
                    <td className="p-4 capitalize">{prod.category}</td>
                    <td className="p-4">${prod.price.toFixed(2)}</td>
                    <td className="p-4">{prod.stock}</td>
                    <td className="p-4 text-center">
                      {prod.isActive ? (
                        <span className="inline-flex items-center gap-1 text-emerald-600 bg-emerald-50 dark:bg-emerald-950/20 px-2.5 py-0.5 rounded-full text-xs font-bold">
                          <Check className="h-3 w-3" /> Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-rose-600 bg-rose-50/20 dark:bg-rose-950/20 px-2.5 py-0.5 rounded-full text-xs font-bold">
                          <X className="h-3 w-3" /> Deactivated
                        </span>
                      )}
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex justify-end gap-2">
                        {/* Image Upload Input Wrap */}
                        <label className="cursor-pointer p-2 border hover:bg-accent rounded-lg transition-colors flex items-center justify-center">
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleImageUpload(prod.id, e)}
                            className="hidden"
                            disabled={uploadingProductId === prod.id}
                          />
                          {uploadingProductId === prod.id ? (
                            <svg className="animate-spin h-4 w-4 text-muted-foreground" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                            </svg>
                          ) : (
                            <ImageIcon className="h-4 w-4 text-muted-foreground" />
                          )}
                        </label>

                        {/* Edit Button */}
                        <button
                          onClick={() => handleOpenEdit(prod)}
                          className="p-2 border hover:bg-accent rounded-lg text-muted-foreground transition-colors flex items-center justify-center"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>

                        {/* Deactivate Button */}
                        <button
                          onClick={() => handleOpenDelete(prod)}
                          disabled={!prod.isActive}
                          className="p-2 border hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-lg text-muted-foreground hover:text-rose-600 disabled:opacity-30 disabled:pointer-events-none transition-colors flex items-center justify-center"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add / Edit Modal */}
      <Dialog
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingProduct ? 'Edit Product Details' : 'Create New Product'}
      >
        <form onSubmit={handleFormSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-muted-foreground uppercase">Product Name</label>
            <Input
              name="name"
              value={formFields.name}
              onChange={handleInputChange}
              error={!!formErrors.name}
              placeholder="e.g. Premium Cotton Crewneck"
              required
            />
            {formErrors.name && <p className="text-xs text-destructive font-semibold">{formErrors.name}</p>}
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-muted-foreground uppercase">Slug Path</label>
            <Input
              name="slug"
              value={formFields.slug}
              onChange={handleInputChange}
              error={!!formErrors.slug}
              placeholder="e.g. premium-cotton-crewneck"
              required
            />
            {formErrors.slug && <p className="text-xs text-destructive font-semibold">{formErrors.slug}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-muted-foreground uppercase">Price ($)</label>
              <Input
                name="price"
                type="number"
                step="0.01"
                value={formFields.price}
                onChange={handleInputChange}
                error={!!formErrors.price}
                placeholder="99.99"
                required
              />
              {formErrors.price && <p className="text-xs text-destructive font-semibold">{formErrors.price}</p>}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-muted-foreground uppercase">Initial Stock</label>
              <Input
                name="stock"
                type="number"
                value={formFields.stock}
                onChange={handleInputChange}
                error={!!formErrors.stock}
                placeholder="50"
                required
              />
              {formErrors.stock && <p className="text-xs text-destructive font-semibold">{formErrors.stock}</p>}
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-muted-foreground uppercase">Category</label>
            <select
              name="category"
              value={formFields.category}
              onChange={handleInputChange}
              className="w-full h-11 border border-input rounded-xl bg-transparent px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <option value="electronics">Electronics</option>
              <option value="clothing">Clothing</option>
              <option value="books">Books</option>
              <option value="home">Home Decor</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-muted-foreground uppercase">Description</label>
            <textarea
              name="description"
              value={formFields.description}
              onChange={handleInputChange}
              rows={3}
              placeholder="Product details, specs and shipping conditions..."
              className="w-full p-3 rounded-xl border bg-transparent text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              required
            />
            {formErrors.description && <p className="text-xs text-destructive font-semibold">{formErrors.description}</p>}
          </div>

          <div className="flex items-center gap-2 pt-2">
            <input
              type="checkbox"
              name="isActive"
              id="isActive"
              checked={formFields.isActive}
              onChange={handleCheckboxChange}
              className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
            />
            <label htmlFor="isActive" className="text-sm font-bold text-foreground cursor-pointer">
              Product is visible & available in catalog (Active)
            </label>
          </div>

          <Button
            type="submit"
            variant="primary"
            className="w-full rounded-xl mt-4"
            isLoading={createMutation.isPending || updateMutation.isPending}
          >
            Confirm & Save Details
          </Button>
        </form>
      </Dialog>

      {/* Delete / Deactivate Confirm Modal */}
      <ConfirmModal
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Deactivate Product"
        message={`Are you sure you want to deactivate "${deletingProduct?.name}"? It will no longer show up in catalog lists, but remains in the database to prevent database constraint issues on old client receipts.`}
        confirmText="Deactivate"
        cancelText="Cancel"
        variant="destructive"
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
}
