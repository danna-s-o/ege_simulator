import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Star } from 'lucide-react';
import { cn } from '../lib/utils';
import { russianTasks } from '../data/russianTasks';

export const RussianTaskList = () => {
  const navigate = useNavigate();
  // Создаем массив от 0 до 19
  const tasks = Array.from({ length: 20 }, (_, i) => i);

  return (
    <div className="flex flex-col h-full bg-gray-50/50 min-h-screen">
      {/* Header */}
      <div className="bg-white px-6 py-4 flex items-center justify-between sticky top-0 z-10 border-b border-gray-100">
        <button 
          onClick={() => navigate('/')} 
          className="p-2 -ml-2 hover:bg-gray-100 rounded-full transition-colors"
        >
          <ChevronLeft className="text-gray-500" />
        </button>
        <h1 className="text-lg font-bold text-gray-900">Русский язык</h1>
        <div className="w-10" /> {/* Spacer for centering */}
      </div>

      <div className="p-6">
        <div className="grid grid-cols-4 gap-3">
          {tasks.map((taskId) => {
            const hasData = !!russianTasks[taskId.toString()];
            
            return (
              <button
                key={taskId}
                onClick={() => navigate(`/trainer/russian/${taskId}`)}
                className={cn(
                  "aspect-square rounded-2xl flex flex-col items-center justify-center relative transition-all active:scale-95",
                  hasData 
                    ? "bg-white shadow-sm border border-blue-100 hover:border-blue-300 hover:shadow-md" 
                    : "bg-gray-100/50 border border-transparent text-gray-400 hover:bg-gray-100"
                )}
              >
                <span className={cn(
                  "text-lg font-bold",
                  hasData ? "text-blue-600" : "text-gray-400"
                )}>
                  {taskId}
                </span>
                
                {hasData && (
                  <div className="absolute top-1 right-1 text-yellow-400">
                    <Star size={10} fill="currentColor" />
                  </div>
                )}
              </button>
            );
          })}
        </div>
        
        <div className="mt-8 text-center">
          <p className="text-sm text-gray-400">
            Выберите номер задания для тренировки
          </p>
        </div>
      </div>
    </div>
  );
};

