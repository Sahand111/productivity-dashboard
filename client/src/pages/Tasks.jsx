import React, { useState } from 'react';
import { useTasks } from '../hooks/useTasks';
import { TaskList } from '../components/tasks/TaskList';
import { Plus } from 'lucide-react';

export default function Tasks() {
  const { tasks, loading, handleToggle, handleDelete, handleAddTask } = useTasks();
  const [newTitle, setNewTitle] = useState('');
  const [priority, setPriority] = useState('Medium');

  const onFormSubmit = (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    handleAddTask({
      title: newTitle.trim(),
      priority: priority,
      completed: false,
      due_date: new Date().toISOString().split('T')[0]
    });

    setNewTitle('');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h2 className="text-2xl font-bold text-slate-900 tracking-tight">All Tasks</h2>

      {/* New Task Inline Form */}
      <form onSubmit={onFormSubmit} className="flex gap-3 bg-white p-3 rounded-2xl border border-slate-200 shadow-sm">
        <input
          type="text"
          placeholder="What needs to be done?"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          className="flex-1 px-4 py-2 text-sm bg-transparent border-0 focus:outline-none"
        />
        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
          className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-600 focus:outline-none"
        >
          <option value="Low">Low</option>
          <option value="Medium">Medium</option>
          <option value="High">High</option>
        </select>
        <button
          type="submit"
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
        >
          <Plus size={16} /> Add Task
        </button>
      </form>

      {/* Compound Task List */}
      <TaskList>
        <TaskList.Header title="Task Items" count={tasks.length} />
        <TaskList.Body>
          {loading ? (
            <div className="py-6 text-center text-slate-400 text-sm">Loading tasks...</div>
          ) : (
            tasks.map(task => (
              <TaskList.Item
                key={task.id}
                task={task}
                onToggle={handleToggle}
                onDelete={handleDelete}
              />
            ))
          )}
        </TaskList.Body>
      </TaskList>
    </div>
  );
}
