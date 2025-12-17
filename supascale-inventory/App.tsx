import React, { useState, useEffect, useCallback } from 'react';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { ProductList } from './components/ProductList';
import { ProductForm } from './components/ProductForm';
import { DataMining } from './components/DataMining';
import { supabase } from './supabaseClient';
import { Product, ViewMode } from './types';
import { TABLE_NAME, PAGE_SIZE } from './constants';
import { generateMockProductData } from './services/geminiService';

function App() {
  const [currentView, setCurrentView] = useState<ViewMode>(ViewMode.DASHBOARD);
  const [products, setProducts] = useState<Product[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(true);
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | undefined>(undefined);
  const [isSaving, setIsSaving] = useState(false);
  
  // AI State
  const [isGenerating, setIsGenerating] = useState(false);

  const fetchProducts = useCallback(async (page: number) => {
    setLoading(true);
    try {
      const from = (page - 1) * PAGE_SIZE;
      const to = from + PAGE_SIZE - 1;

      // Note: For Data Mining, we ideally want ALL data or a large sample.
      // The current implementation uses the paginated data for the dashboard/list.
      // If we are in Data Mining mode, we might want to fetch a larger sample in the background, 
      // but for this demo, using the current page + extra logic in DataMining component is acceptable,
      // or we can just fetch 100 items if the user switches to Data Mining.
      
      const { data, count, error } = await supabase
        .from(TABLE_NAME)
        .select('*', { count: 'exact' })
        .order('id', { ascending: false }) // Show newest first
        .range(from, to);

      if (error) throw error;

      setProducts(data || []);
      if (count !== null) setTotalCount(count);
    } catch (error) {
      console.error('Error fetching products:', error);
      alert('Failed to fetch data. Check Supabase connection.');
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial Fetch
  useEffect(() => {
    fetchProducts(currentPage);
  }, [fetchProducts, currentPage]);

  // Special fetch for Data Mining to get a better sample size (e.g. 2000 items)
  // This runs when switching to Data Mining view
  useEffect(() => {
    if (currentView === ViewMode.DATA_MINING) {
        const fetchMiningSample = async () => {
            setLoading(true);
            const { data } = await supabase
                .from(TABLE_NAME)
                .select('*')
                .order('id', { ascending: false })
                .limit(2000); // Limit sample to 2000 for mining as requested
            if (data) setProducts(data);
            setLoading(false);
        };
        fetchMiningSample();
    } else if (currentView === ViewMode.PRODUCTS || currentView === ViewMode.DASHBOARD) {
        // Reset to paginated view
        fetchProducts(currentPage);
    }
  }, [currentView, currentPage, fetchProducts]);


  const handleCreateOrUpdate = async (productData: Omit<Product, 'id' | 'created_at'> & { id?: number }) => {
    setIsSaving(true);
    try {
      const payload: any = {
        name: productData.name,
        category: productData.category,
        price: productData.price,
        created_at: new Date().toISOString()
      };

      if (!productData.id) {
         payload.id = Math.floor(Math.random() * 9000000000) + 1; 
      }

      if (productData.id) {
        const { error } = await supabase
          .from(TABLE_NAME)
          .update(payload)
          .eq('id', productData.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from(TABLE_NAME)
          .insert([payload]);
        if (error) throw error;
      }

      // Refresh data based on view
      if (currentView === ViewMode.DATA_MINING) {
          // Re-fetch sample
          const { data } = await supabase.from(TABLE_NAME).select('*').limit(2000);
          if (data) setProducts(data);
      } else {
          await fetchProducts(currentPage);
      }
      setIsModalOpen(false);
    } catch (error) {
      console.error('Error saving product:', error);
      alert('Failed to save product. ' + (error as any).message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    
    try {
      const { error } = await supabase
        .from(TABLE_NAME)
        .delete()
        .eq('id', id);

      if (error) throw error;
      await fetchProducts(currentPage);
    } catch (error) {
      console.error('Error deleting product:', error);
      alert('Failed to delete product.');
    }
  };

  const handleGenerateMockData = async () => {
    setIsGenerating(true);
    try {
      const mockItems = await generateMockProductData(5);
      
      const itemsToInsert = mockItems.map(item => ({
        ...item,
        id: Math.floor(Math.random() * 9000000000) + 1,
        created_at: new Date().toISOString()
      }));

      const { error } = await supabase
        .from(TABLE_NAME)
        .insert(itemsToInsert);

      if (error) throw error;
      
      await fetchProducts(currentPage);
    } catch (error) {
      console.error('Error generating data:', error);
      alert('Failed to generate data.');
    } finally {
      setIsGenerating(false);
    }
  };

  const openAddModal = () => {
    setEditingProduct(undefined);
    setIsModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setIsModalOpen(true);
  };

  return (
    <Layout currentView={currentView} onNavigate={setCurrentView}>
      
      {currentView === ViewMode.DASHBOARD && (
        <Dashboard 
          products={products} 
          totalCount={totalCount}
          loading={loading}
        />
      )}

      {currentView === ViewMode.PRODUCTS && (
        <ProductList 
          products={products}
          totalCount={totalCount}
          currentPage={currentPage}
          pageSize={PAGE_SIZE}
          loading={loading}
          onPageChange={setCurrentPage}
          onAdd={openAddModal}
          onEdit={openEditModal}
          onDelete={handleDelete}
          onGenerateMock={handleGenerateMockData}
          isGenerating={isGenerating}
        />
      )}

      {currentView === ViewMode.DATA_MINING && (
        <DataMining 
          products={products}
          loading={loading}
        />
      )}

      {isModalOpen && (
        <ProductForm 
          initialData={editingProduct}
          onSave={handleCreateOrUpdate}
          onClose={() => setIsModalOpen(false)}
          isSaving={isSaving}
        />
      )}
    </Layout>
  );
}

export default App;