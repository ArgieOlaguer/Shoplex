import React, { useState, useMemo, useEffect } from 'react';
import { Product } from '../types';
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, ZAxis } from 'recharts';
import { predictCategory } from '../services/geminiService';
import { BrainCircuit, Tags, Loader2, ArrowRight } from 'lucide-react';

interface DataMiningProps {
  products: Product[];
  loading: boolean;
}

type Tab = 'CLUSTERING' | 'CLASSIFICATION';

interface Cluster {
  id: number;
  label: string;
  color: string;
  minPrice: number;
  maxPrice: number;
  count: number;
  points: { x: number; y: number; name: string }[];
}

export const DataMining: React.FC<DataMiningProps> = ({ products, loading }) => {
  const [activeTab, setActiveTab] = useState<Tab>('CLUSTERING');
  
  // Classification State
  const [classifyName, setClassifyName] = useState('');
  const [classifyPrice, setClassifyPrice] = useState<string>('');
  const [predictedCategory, setPredictedCategory] = useState<string | null>(null);
  const [isPredicting, setIsPredicting] = useState(false);

  // K-Means Logic (K=3)
  const clusters = useMemo(() => {
    if (products.length === 0) return [];

    // 1. Prepare Data
    const prices = products.map(p => p.price).sort((a, b) => a - b);
    if (prices.length < 3) return []; // Not enough data for 3 clusters

    // 2. Initialize Centroids (Min, Median, Max)
    let centroids = [
      prices[0],
      prices[Math.floor(prices.length / 2)],
      prices[prices.length - 1]
    ];
    
    // 3. Simple Iterative K-Means (5 iterations is enough for 1D)
    let assignments = new Array(prices.length).fill(0);
    
    for (let iter = 0; iter < 10; iter++) {
      // Assign points to closest centroid
      products.forEach((p, idx) => {
        let minDist = Infinity;
        let clusterIdx = 0;
        centroids.forEach((c, cIdx) => {
          const dist = Math.abs(p.price - c);
          if (dist < minDist) {
            minDist = dist;
            clusterIdx = cIdx;
          }
        });
        assignments[idx] = clusterIdx;
      });
      
      // Update centroids
      const sums = [0, 0, 0];
      const counts = [0, 0, 0];
      products.forEach((p, idx) => {
        sums[assignments[idx]] += p.price;
        counts[assignments[idx]]++;
      });
      
      centroids = centroids.map((c, i) => counts[i] > 0 ? sums[i] / counts[i] : c);
    }

    // 4. Format Output
    // Sort centroids to ensure Cluster 1 is "Budget", 2 is "Standard", 3 is "Premium"
    const sortedCentroidIndices = centroids
      .map((val, idx) => ({ val, idx }))
      .sort((a, b) => a.val - b.val)
      .map(item => item.idx);

    const clusterLabels = ['Budget Tier', 'Standard Tier', 'Premium Tier'];
    const clusterColors = ['#10B981', '#3B82F6', '#8B5CF6']; // Green, Blue, Purple

    const resultClusters: Cluster[] = sortedCentroidIndices.map((originalIdx, rank) => {
      const clusterPoints = products
        .filter((_, i) => assignments[i] === originalIdx)
        .map(p => ({ x: p.id, y: p.price, name: p.name }));
        
      const clusterPrices = clusterPoints.map(p => p.y);

      return {
        id: rank,
        label: clusterLabels[rank],
        color: clusterColors[rank],
        minPrice: Math.min(...clusterPrices),
        maxPrice: Math.max(...clusterPrices),
        count: clusterPoints.length,
        points: clusterPoints
      };
    });

    return resultClusters;
  }, [products]);

  const handleClassify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!classifyName || !classifyPrice) return;
    
    setIsPredicting(true);
    setPredictedCategory(null);
    
    const existingCategories = products.map(p => p.category);
    const category = await predictCategory(classifyName, parseFloat(classifyPrice), existingCategories);
    
    setPredictedCategory(category);
    setIsPredicting(false);
  };

  if (loading) {
    return (
      <div className="h-full flex flex-col items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
        <p className="text-slate-500">Loading data for mining...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-10">
      {/* Tab Navigation */}
      <div className="bg-white p-1 rounded-xl shadow-sm border border-slate-200 inline-flex">
        <button
          onClick={() => setActiveTab('CLUSTERING')}
          className={`px-6 py-2 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'CLUSTERING' 
              ? 'bg-blue-600 text-white shadow-sm' 
              : 'text-slate-500 hover:bg-slate-50'
          }`}
        >
          Clustering (K-Means)
        </button>
        <button
          onClick={() => setActiveTab('CLASSIFICATION')}
          className={`px-6 py-2 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'CLASSIFICATION' 
              ? 'bg-blue-600 text-white shadow-sm' 
              : 'text-slate-500 hover:bg-slate-50'
          }`}
        >
          Classification (AI)
        </button>
      </div>

      {activeTab === 'CLUSTERING' && (
        <div className="space-y-6">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {clusters.map((cluster) => (
              <div key={cluster.id} className="bg-white p-6 rounded-xl shadow-sm border-l-4" style={{ borderLeftColor: cluster.color }}>
                <h3 className="font-bold text-slate-800 text-lg flex justify-between items-center">
                  {cluster.label}
                  <span className="text-xs font-normal px-2 py-1 bg-slate-100 rounded-full text-slate-600">
                    k={cluster.id + 1}
                  </span>
                </h3>
                <div className="mt-4 space-y-1">
                  <p className="text-sm text-slate-500">Items: <span className="font-semibold text-slate-800">{cluster.count}</span></p>
                  <p className="text-sm text-slate-500">Range: <span className="font-semibold text-slate-800">${cluster.minPrice.toFixed(0)} - ${cluster.maxPrice.toFixed(0)}</span></p>
                </div>
              </div>
            ))}
          </div>

          {/* Visualization */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 h-[500px] flex flex-col">
            <h3 className="text-lg font-semibold text-slate-800 mb-2">Price Clustering Analysis</h3>
            <p className="text-sm text-slate-500 mb-6">Visualizing product segments based on price affinity.</p>
            
            <div className="flex-1 w-full min-h-0">
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" dataKey="x" name="Product ID" unit="" stroke="#94a3b8" />
                  <YAxis type="number" dataKey="y" name="Price" unit="$" stroke="#94a3b8" />
                  <ZAxis type="category" dataKey="name" name="Product" />
                  <Tooltip 
                    cursor={{ strokeDasharray: '3 3' }} 
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload;
                        return (
                          <div className="bg-white p-3 border border-slate-200 shadow-lg rounded-lg">
                            <p className="font-bold text-slate-800">{data.name}</p>
                            <p className="text-sm text-blue-600">Price: ${data.y}</p>
                            <p className="text-xs text-slate-500 mt-1">ID: {data.x}</p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  {clusters.map((cluster) => (
                    <Scatter key={cluster.id} name={cluster.label} data={cluster.points} fill={cluster.color}>
                      {cluster.points.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={cluster.color} />
                      ))}
                    </Scatter>
                  ))}
                </ScatterChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'CLASSIFICATION' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
                <BrainCircuit size={24} />
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-800">Product Classifier</h3>
                <p className="text-sm text-slate-500">AI-Powered Category Prediction</p>
              </div>
            </div>

            <form onSubmit={handleClassify} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Product Name</label>
                <input
                  type="text"
                  required
                  value={classifyName}
                  onChange={(e) => setClassifyName(e.target.value)}
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                  placeholder="e.g., Heavy Duty Yoga Mat"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Estimated Price ($)</label>
                <input
                  type="number"
                  required
                  min="0"
                  step="0.01"
                  value={classifyPrice}
                  onChange={(e) => setClassifyPrice(e.target.value)}
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                  placeholder="e.g., 29.99"
                />
              </div>

              <button
                type="submit"
                disabled={isPredicting || !classifyName || !classifyPrice}
                className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50 flex justify-center items-center gap-2"
              >
                {isPredicting ? (
                  <>
                    <Loader2 className="animate-spin" size={20} />
                    Analyzing Patterns...
                  </>
                ) : (
                  <>
                    <BrainCircuit size={20} />
                    Classify Product
                  </>
                )}
              </button>
            </form>
          </div>

          <div className="space-y-6">
             {/* Result Card */}
             {predictedCategory ? (
               <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-8 rounded-xl border border-green-100 shadow-sm animate-fade-in">
                 <h4 className="text-sm font-semibold text-green-800 uppercase tracking-wider mb-4">Prediction Result</h4>
                 <div className="flex items-center gap-4">
                   <div className="bg-white p-4 rounded-full shadow-sm text-green-600">
                     <Tags size={32} />
                   </div>
                   <div>
                     <p className="text-slate-500 text-sm mb-1">Recommended Category</p>
                     <p className="text-3xl font-bold text-slate-800">{predictedCategory}</p>
                   </div>
                 </div>
                 <div className="mt-6 pt-6 border-t border-green-200/50">
                    <p className="text-green-700 text-sm flex items-center gap-2">
                       <BrainCircuit size={16} />
                       Based on semantic analysis of "{classifyName}" and market positioning at ${classifyPrice}.
                    </p>
                 </div>
               </div>
             ) : (
               <div className="bg-slate-50 p-8 rounded-xl border border-slate-200 border-dashed h-full flex flex-col items-center justify-center text-center opacity-70">
                 <div className="bg-white p-4 rounded-full mb-4 text-slate-300">
                   <ArrowRight size={32} />
                 </div>
                 <h4 className="font-semibold text-slate-400">Ready to Classify</h4>
                 <p className="text-sm text-slate-400 mt-2 max-w-xs">
                   Enter product details to predict the most suitable category based on existing inventory patterns.
                 </p>
               </div>
             )}
          </div>
        </div>
      )}
    </div>
  );
};
