'use client';
import { useState, useEffect } from 'react';
import Image from 'next/image';

export default function Home() {
  const [events, setEvents] = useState<any[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<any>(null);
  const [photos, setPhotos] = useState<any[]>([]);
  const [showCreateEvent, setShowCreateEvent] = useState(false);
  const [newEvent, setNewEvent] = useState({
    name: '',
    date: new Date().toISOString().split('T')[0],
    location: '',
    description: '',
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState('');
  const [tags, setTags] = useState<any[]>([]);
  const [uploadFiles, setUploadFiles] = useState<File[]>([]);
  const [showPreview, setShowPreview] = useState(false);
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);
  
  useEffect(() => {
    fetchEvents();
    fetchTags();
  }, []);
  
  useEffect(() => {
    if (selectedEvent) {
      fetchPhotos(selectedEvent.id);
    }
  }, [selectedEvent]);
  
  const fetchEvents = async () => {
    const res = await fetch('/api/events');
    const data = await res.json();
    setEvents(data);
  };
  
  const fetchPhotos = async (eventId: string) => {
    const res = await fetch(`/api/events/${eventId}`);
    const data = await res.json();
    setPhotos(data.photos || []);
  };
  
  const fetchTags = async () => {
    const res = await fetch('/api/tags');
    const data = await res.json();
    setTags(data);
  };
  
  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/events', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(newEvent),
    });
    const data = await res.json();
    setEvents([data, ...events]);
    setShowCreateEvent(false);
    setNewEvent({
      name: '',
      date: new Date().toISOString().split('T')[0],
      location: '',
      description: '',
    });
  };
  
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setUploadFiles(Array.from(e.target.files));
    }
  };
  
  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEvent || uploadFiles.length === 0) return;
    
    const formData = new FormData();
    formData.append('eventId', selectedEvent.id);
    uploadFiles.forEach(file => {
      formData.append('files', file);
    });
    
    const res = await fetch('/api/photos', {
      method: 'POST',
      body: formData,
    });
    
    const data = await res.json();
    setPhotos([...data, ...photos]);
    setUploadFiles([]);
  };
  
  const handleSearch = async () => {
    let url = '/api/search';
    const params = new URLSearchParams();
    if (searchQuery) params.append('q', searchQuery);
    if (selectedTag) params.append('tag', selectedTag);
    if (selectedEvent) params.append('eventId', selectedEvent.id);
    if (params.toString()) url += `?${params.toString()}`;
    
    const res = await fetch(url);
    const data = await res.json();
    setPhotos(data);
  };
  
  const handleTagPhoto = async (photoId: string, tagNames: string[]) => {
    try {
      const res = await fetch(`/api/photos/${photoId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ tags: tagNames }),
      });
      
      if (!res.ok) {
        throw new Error('Failed to update tags');
      }
      
      const data = await res.json();
      setPhotos(photos.map(photo => photo.id === photoId ? data : photo));
    } catch (error) {
      console.error('Error updating tags:', error);
    }
  };
  
  const openPreview = (index: number) => {
    setCurrentPhotoIndex(index);
    setShowPreview(true);
  };
  
  const closePreview = () => {
    setShowPreview(false);
  };
  
  const nextPhoto = () => {
    setCurrentPhotoIndex((prev) => (prev + 1) % photos.length);
  };
  
  const prevPhoto = () => {
    setCurrentPhotoIndex((prev) => (prev - 1 + photos.length) % photos.length);
  };
  
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm">
        <div className="container mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold text-gray-900">企业团建照片墙</h1>
        </div>
      </header>
      
      <main className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* 活动列表 */}
          <div className="md:col-span-1">
            <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
              <h2 className="text-xl font-semibold mb-4">活动列表</h2>
              <button 
                onClick={() => setShowCreateEvent(!showCreateEvent)}
                className="w-full bg-blue-500 text-white py-2 px-4 rounded-md mb-4 hover:bg-blue-600"
              >
                {showCreateEvent ? '取消' : '创建活动'}
              </button>
              
              {showCreateEvent && (
                <form onSubmit={handleCreateEvent} className="mb-4">
                  <div className="mb-2">
                    <label className="block text-sm font-medium text-gray-700">活动名称</label>
                    <input 
                      type="text" 
                      value={newEvent.name} 
                      onChange={(e) => setNewEvent({...newEvent, name: e.target.value})}
                      className="w-full border rounded-md px-3 py-2"
                      required
                    />
                  </div>
                  <div className="mb-2">
                    <label className="block text-sm font-medium text-gray-700">活动日期</label>
                    <input 
                      type="date" 
                      value={newEvent.date} 
                      onChange={(e) => setNewEvent({...newEvent, date: e.target.value})}
                      className="w-full border rounded-md px-3 py-2"
                      required
                    />
                  </div>
                  <div className="mb-2">
                    <label className="block text-sm font-medium text-gray-700">活动地点</label>
                    <input 
                      type="text" 
                      value={newEvent.location} 
                      onChange={(e) => setNewEvent({...newEvent, location: e.target.value})}
                      className="w-full border rounded-md px-3 py-2"
                      required
                    />
                  </div>
                  <div className="mb-2">
                    <label className="block text-sm font-medium text-gray-700">活动描述</label>
                    <textarea 
                      value={newEvent.description} 
                      onChange={(e) => setNewEvent({...newEvent, description: e.target.value})}
                      className="w-full border rounded-md px-3 py-2"
                    />
                  </div>
                  <button type="submit" className="w-full bg-green-500 text-white py-2 px-4 rounded-md hover:bg-green-600">
                    保存
                  </button>
                </form>
              )}
              
              <ul className="space-y-2">
                {events.map(event => (
                  <li key={event.id}>
                    <button
                      onClick={() => setSelectedEvent(event)}
                      className={`w-full text-left p-3 rounded-md ${selectedEvent?.id === event.id ? 'bg-blue-100 text-blue-800' : 'hover:bg-gray-100'}`}
                    >
                      <div className="font-medium">{event.name}</div>
                      <div className="text-sm text-gray-500">{event.date.split('T')[0]}</div>
                      <div className="text-sm text-gray-500">{event.location}</div>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            
            {/* 搜索和标签 */}
            <div className="bg-white rounded-lg shadow-sm p-4">
              <h2 className="text-xl font-semibold mb-4">搜索</h2>
              <div className="mb-4">
                <input 
                  type="text" 
                  placeholder="搜索活动或标签"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full border rounded-md px-3 py-2 mb-2"
                />
                <select 
                  value={selectedTag}
                  onChange={(e) => setSelectedTag(e.target.value)}
                  className="w-full border rounded-md px-3 py-2 mb-2"
                >
                  <option value="">所有标签</option>
                  {tags.map(tag => (
                    <option key={tag.id} value={tag.name}>{tag.name}</option>
                  ))}
                </select>
                <button 
                  onClick={handleSearch}
                  className="w-full bg-gray-500 text-white py-2 px-4 rounded-md hover:bg-gray-600"
                >
                  搜索
                </button>
              </div>
            </div>
          </div>
          
          {/* 照片墙 */}
          <div className="md:col-span-3">
            {selectedEvent ? (
              <div>
                <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
                  <h2 className="text-2xl font-semibold mb-2">{selectedEvent.name}</h2>
                  <div className="text-gray-500 mb-4">
                    <span className="mr-4">{selectedEvent.date.split('T')[0]}</span>
                    <span>{selectedEvent.location}</span>
                  </div>
                  {selectedEvent.description && (
                    <p className="text-gray-700 mb-4">{selectedEvent.description}</p>
                  )}
                  
                  {/* 上传照片 */}
                  <form onSubmit={handleUpload} className="mb-4">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-medium">上传照片</h3>
                      <input 
                        type="file" 
                        multiple 
                        onChange={handleFileChange}
                        className="border rounded-md px-2 py-1"
                      />
                    </div>
                    {uploadFiles.length > 0 && (
                      <p className="text-sm text-gray-500 mb-2">
                        已选择 {uploadFiles.length} 个文件
                      </p>
                    )}
                    <button 
                      type="submit" 
                      disabled={uploadFiles.length === 0}
                      className="bg-blue-500 text-white py-2 px-4 rounded-md hover:bg-blue-600 disabled:bg-gray-300"
                    >
                      上传
                    </button>
                  </form>
                </div>
                
                {/* 照片网格 */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {photos.map((photo, index) => (
                    <div key={photo.id} className="bg-white rounded-lg shadow-sm overflow-hidden">
                      <div 
                        className="relative h-48 cursor-pointer"
                        onClick={() => openPreview(index)}
                      >
                        <Image 
                          src={photo.path} 
                          alt="Photo" 
                          fill 
                          unoptimized={true}
                          className="object-cover hover:scale-105 transition-transform"
                        />
                      </div>
                      <div className="p-4">
                        <div className="flex flex-wrap gap-2 mb-3">
                          {photo.tags && photo.tags.map((tag: any) => (
                            <span key={tag.id} className="bg-gray-100 text-gray-800 text-xs px-2 py-1 rounded">
                              {tag.name}
                            </span>
                          ))}
                        </div>
                        <div className="flex gap-2">
                          <input 
                            type="text" 
                            placeholder="添加标签"
                            onKeyPress={async (e) => {
                              if (e.key === 'Enter' && e.target instanceof HTMLInputElement) {
                                const tagName = e.target.value.trim();
                                if (tagName) {
                                  const existingTags = photo.tags ? photo.tags.map((tag: any) => tag.name) : [];
                                  await handleTagPhoto(photo.id, [...existingTags, tagName]);
                                  e.target.value = '';
                                }
                              }
                            }}
                            className="flex-1 border rounded-md px-2 py-1 text-sm"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                
                {photos.length === 0 && (
                  <div className="bg-white rounded-lg shadow-sm p-8 text-center">
                    <p className="text-gray-500">暂无照片</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-white rounded-lg shadow-sm p-8 text-center">
                <p className="text-gray-500">请选择一个活动查看照片</p>
              </div>
            )}
          </div>
        </div>
      </main>
      
      {/* 图片预览模态框 */}
      {showPreview && photos.length > 0 && (
        <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50 p-4">
          <div className="relative w-full max-w-4xl max-h-[90vh] bg-black rounded-lg overflow-hidden">
            <button 
              onClick={closePreview}
              className="absolute top-4 right-4 bg-white bg-opacity-50 rounded-full p-2 hover:bg-opacity-100 z-10"
            >
              ×
            </button>
            <button 
              onClick={prevPhoto}
              className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white bg-opacity-50 rounded-full p-2 hover:bg-opacity-100 z-10"
            >
              ←
            </button>
            <div className="w-full h-[80vh] flex items-center justify-center">
              <img 
                src={photos[currentPhotoIndex].path} 
                alt="Preview" 
                className="max-w-full max-h-full object-contain"
              />
            </div>
            <button 
              onClick={nextPhoto}
              className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white bg-opacity-50 rounded-full p-2 hover:bg-opacity-100 z-10"
            >
              →
            </button>
            <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-white bg-opacity-50 rounded-full px-4 py-2 z-10">
              {currentPhotoIndex + 1} / {photos.length}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
