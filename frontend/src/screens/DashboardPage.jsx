import React, { useEffect, useState, useCallback } from 'react';
import { BuildingOffice2Icon, PlusIcon, ArrowRightOnRectangleIcon, ClipboardDocumentIcon, PhotoIcon, CalendarIcon, UserCircleIcon } from '@heroicons/react/24/outline';

const DashboardPage = ({ user, onLogout, manifest }) => {
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [logs, setLogs] = useState([]);
  const [users, setUsers] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [loading, setLoading] = useState(true);
  
  const [newTask, setNewTask] = useState({ title: '', assigneeId: '', dueDate: '' });
  const [newLog, setNewLog] = useState({ notes: '', photo: null, logDate: new Date().toISOString().split('T')[0]});

  const fetchProjects = useCallback(async () => {
    try {
      const response = await manifest.from('projects').find({ include: ['manager'], sort: { createdAt: 'desc' } });
      setProjects(response.data);
      if (response.data.length > 0) {
        setSelectedProject(response.data[0]);
      }
    } catch (error) {
      console.error('Failed to fetch projects:', error);
    } finally {
      setLoading(false);
    }
  }, [manifest]);

  const fetchProjectDetails = useCallback(async () => {
    if (!selectedProject) return;
    try {
      const [tasksRes, logsRes] = await Promise.all([
        manifest.from('tasks').find({ filter: { projectId: selectedProject.id }, include: ['assignee'], sort: { createdAt: 'desc' } }),
        manifest.from('dailylogs').find({ filter: { projectId: selectedProject.id }, include: ['author'], sort: { logDate: 'desc' } })
      ]);
      setTasks(tasksRes.data);
      setLogs(logsRes.data);
    } catch (error) {
      console.error('Failed to fetch project details:', error);
    }
  }, [manifest, selectedProject]);

  const fetchUsers = useCallback(async () => {
    if(user.role === 'Manager') { 
      try {
        const response = await manifest.from('users').find();
        setUsers(response.data);
      } catch (error) {
        console.error('Failed to fetch users:', error);
      }
    }
  }, [manifest, user.role]);

  useEffect(() => {
    fetchProjects();
    fetchUsers();
  }, [fetchProjects, fetchUsers]);

  useEffect(() => {
    fetchProjectDetails();
  }, [selectedProject, fetchProjectDetails]);

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!newTask.title || !selectedProject) return;
    try {
      await manifest.from('tasks').create({
        ...newTask,
        projectId: selectedProject.id,
      });
      setNewTask({ title: '', assigneeId: '', dueDate: '' });
      fetchProjectDetails(); // Refresh tasks
    } catch (error) {
      console.error('Failed to create task:', error);
      alert(`Error: ${error.message}`);
    }
  };

  const handleCreateLog = async (e) => {
    e.preventDefault();
    if (!newLog.notes || !selectedProject) return;
    try {
      await manifest.from('dailylogs').create({
        ...newLog,
        projectId: selectedProject.id,
        authorId: user.id,
      });
      setNewLog({ notes: '', photo: null, logDate: new Date().toISOString().split('T')[0]});
      fetchProjectDetails(); // Refresh logs
    } catch (error) {
      console.error('Failed to create log:', error);
      alert(`Error: ${error.message}`);
    }
  };
  
  const handleStatusChange = async (task, newStatus) => {
    try {
        await manifest.from('tasks').update(task.id, { status: newStatus });
        fetchProjectDetails(); // Refresh tasks
    } catch (error) {
        console.error('Failed to update task status:', error);
        alert(`Error: ${error.message}`);
    }
  };

  if (loading) {
    return <div className="min-h-screen bg-gray-50 flex items-center justify-center">Loading dashboard...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center h-16">
          <div className="flex items-center space-x-2">
            <BuildingOffice2Icon className="h-7 w-auto text-blue-600" />
            <span className="text-xl font-bold text-gray-900">ConstructFlow</span>
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-right">
                <p className="font-semibold text-gray-800">{user.name}</p>
                <p className="text-sm text-gray-500">{user.role}</p>
            </div>
            <button onClick={onLogout} className="p-2 rounded-full text-gray-500 hover:bg-gray-100 hover:text-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
              <ArrowRightOnRectangleIcon className="h-6 w-6" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Projects List */}
          <div className="lg:col-span-1">
            <div className="bg-white p-6 rounded-lg shadow">
              <h2 className="text-xl font-semibold mb-4">Projects</h2>
              <div className="space-y-2">
                {projects.map(p => (
                  <div key={p.id} onClick={() => setSelectedProject(p)} className={`p-3 rounded-md cursor-pointer transition-colors ${selectedProject?.id === p.id ? 'bg-blue-100 border-blue-500' : 'bg-gray-50 hover:bg-gray-100 border-transparent'} border`}>
                    <p className="font-semibold text-gray-900">{p.title}</p>
                    <p className="text-sm text-gray-500">{p.address}</p>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${p.status === 'Completed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>{p.status}</span>
                  </div>
                ))}
                 {projects.length === 0 && <p className="text-gray-500">No projects found. An Admin or Manager can create one in the <a href="/admin" target="_blank" className="text-blue-600 hover:underline">Admin Panel</a>.</p>}
              </div>
            </div>
          </div>

          {/* Right Column: Project Details */}
          <div className="lg:col-span-2 space-y-8">
            {selectedProject ? (
              <>
                {/* Task Management */}
                 <div className="bg-white p-6 rounded-lg shadow">
                  <h2 className="text-xl font-semibold mb-4 flex items-center"><ClipboardDocumentIcon className="h-6 w-6 mr-2 text-gray-500" />Tasks for {selectedProject.title}</h2>
                  {['Manager', 'Foreman'].includes(user.role) && (
                      <form onSubmit={handleCreateTask} className="mb-6 p-4 bg-gray-50 rounded-lg space-y-3">
                        <input type="text" placeholder="New task title..." value={newTask.title} onChange={e => setNewTask({...newTask, title: e.target.value})} className="w-full p-2 border rounded-md shadow-sm" required />
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                           <input type="date" value={newTask.dueDate} onChange={e => setNewTask({...newTask, dueDate: e.target.value})} className="w-full p-2 border rounded-md shadow-sm" />
                            <select value={newTask.assigneeId} onChange={e => setNewTask({...newTask, assigneeId: e.target.value})} className="w-full p-2 border rounded-md shadow-sm bg-white">
                                <option value="">Assign to...</option>
                                {users.map(u => <option key={u.id} value={u.id}>{u.name} ({u.role})</option>)}
                            </select>
                           <button type="submit" className="w-full bg-blue-600 text-white p-2 rounded-md hover:bg-blue-700 font-semibold flex items-center justify-center"><PlusIcon className="h-5 w-5 mr-1"/>Add Task</button>
                        </div>
                      </form>
                  )}
                  <div className="space-y-3">
                    {tasks.map(task => (
                      <div key={task.id} className="p-3 border rounded-md flex justify-between items-center">
                        <div>
                          <p className="font-medium text-gray-800">{task.title}</p>
                          <div className="flex items-center space-x-4 text-sm text-gray-500 mt-1">
                             {task.assignee && <span className="flex items-center"><UserCircleIcon className="h-4 w-4 mr-1"/> {task.assignee.name}</span>}
                             {task.dueDate && <span className="flex items-center"><CalendarIcon className="h-4 w-4 mr-1"/> {new Date(task.dueDate).toLocaleDateString()}</span>}
                          </div>
                        </div>
                        <select value={task.status} onChange={e => handleStatusChange(task, e.target.value)} className="p-1.5 border rounded-md shadow-sm bg-white text-sm focus:ring-blue-500 focus:border-blue-500">
                           <option value="To Do">To Do</option>
                           <option value="In Progress">In Progress</option>
                           <option value="Done">Done</option>
                        </select>
                      </div>
                    ))}
                    {tasks.length === 0 && <p className="text-center text-gray-500 py-4">No tasks for this project yet.</p>}
                  </div>
                </div>

                {/* Daily Logs */}
                 <div className="bg-white p-6 rounded-lg shadow">
                  <h2 className="text-xl font-semibold mb-4 flex items-center"><PhotoIcon className="h-6 w-6 mr-2 text-gray-500"/>Daily Logs</h2>
                  {['Manager', 'Foreman'].includes(user.role) && (
                      <form onSubmit={handleCreateLog} className="mb-6 p-4 bg-gray-50 rounded-lg space-y-3">
                        <input type="date" value={newLog.logDate} onChange={e => setNewLog({...newLog, logDate: e.target.value})} className="w-full p-2 border rounded-md shadow-sm" required />
                        <textarea placeholder="Log notes..." value={newLog.notes} onChange={e => setNewLog({...newLog, notes: e.target.value})} className="w-full p-2 border rounded-md shadow-sm" rows="3" required></textarea>
                        <input type="file" onChange={e => setNewLog({...newLog, photo: e.target.files[0]})} className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"/>
                        <button type="submit" className="w-full bg-green-600 text-white p-2 rounded-md hover:bg-green-700 font-semibold flex items-center justify-center"><PlusIcon className="h-5 w-5 mr-1"/>Add Log</button>
                      </form>
                  )}
                  <div className="space-y-4">
                    {logs.map(log => (
                      <div key={log.id} className="p-3 border rounded-md flex space-x-4">
                        {log.photo && <img src={log.photo.thumbnail.url} alt="Daily log" className="w-32 h-24 object-cover rounded-md"/>}
                        <div className="flex-1">
                          <p className="font-semibold text-gray-600">{new Date(log.logDate).toLocaleDateString()}</p>
                          <p className="text-gray-800">{log.notes}</p>
                          <p className="text-sm text-gray-500 mt-1">- {log.author.name}</p>
                        </div>
                      </div>
                    ))}
                    {logs.length === 0 && <p className="text-center text-gray-500 py-4">No daily logs for this project yet.</p>}
                  </div>
                </div>
              </>
            ) : (
              <div className="bg-white p-10 rounded-lg shadow text-center">
                <h2 className="text-xl font-semibold text-gray-800">Welcome to ConstructFlow</h2>
                <p className="text-gray-600 mt-2">Select a project from the left to view its details, or create a new one in the Admin Panel if you are a Manager.</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default DashboardPage;
