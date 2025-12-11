import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import TaskCard from "./TaskCard";
import TaskHistory from "./TaskHistory";
import "./KanbanBoard.css";

const KanbanBoard = () => {
  const navigate = useNavigate();
  const [tasks, setTasks] = useState({ backlog: [], todo: [], inProgress: [], done: [] });
  const [history, setHistory] = useState(() => {
    // Load history from localStorage on component mount
    const savedHistory = localStorage.getItem('kanban-history');
    return savedHistory ? JSON.parse(savedHistory) : [];
  });
  const [newTask, setNewTask] = useState("");
  const [error, setError] = useState("");

  const addToHistory = (message) => {
    const timestamp = new Date().toLocaleString();
    const newHistory = [...history, `${timestamp}: ${message}`];
    setHistory(newHistory);
    // Save to localStorage
    localStorage.setItem('kanban-history', JSON.stringify(newHistory));
  };

  const getAuthHeaders = () => {
    const token = localStorage.getItem('token');
    return token ? {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    } : {
      'Content-Type': 'application/json'
    };
  };

  const handleAuthError = (response) => {
    if (response.status === 401) {
      localStorage.removeItem('token');
      navigate('/login');
      return true;
    }
    return false;
  };

  const fetchTasks = async () => {
    try {
      const response = await fetch("http://localhost:5001/Tasks", {
        headers: getAuthHeaders()
      });
      
      if (handleAuthError(response)) return;
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      setTasks({
        backlog: data.filter(task => task.status === "backlog"),
        todo: data.filter(task => task.status === "todo"),
        inProgress: data.filter(task => task.status === "inProgress"),
        done: data.filter(task => task.status === "done"),
      });
      setError("");
    } catch (error) {
      console.error("Error fetching tasks:", error);
      setError("Failed to fetch tasks. Please try again.");
    }
  };

  useEffect(() => {
    fetchTasks();
    // Add initial history entry only if history is empty
    if (history.length === 0) {
      addToHistory("Kanban board loaded");
    }
  }, []);

  const handleAddTask = async () => {
    if (!newTask.trim()) return;
    try {
      const response = await fetch("http://localhost:5001/Tasks", {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({ title: newTask, status: "backlog" }),
      });
      
      if (handleAuthError(response)) return;
      
      if (response.ok) {
        fetchTasks();
        addToHistory(`Added task: "${newTask}" to Backlog`);
        setNewTask("");
        setError("");
      } else {
        const errorData = await response.json();
        setError(errorData.error || "Failed to add task");
      }
    } catch (error) {
      console.error("Error adding task:", error);
      setError("Failed to add task. Please try again.");
    }
  };

  const handleDeleteTask = async (taskId) => {
    try {
      // Find the task to get its title before deleting
      const taskToDelete = Object.values(tasks).flat().find(task => task._id === taskId);
      const response = await fetch(`http://localhost:5001/Tasks/${taskId}`, { 
        method: "DELETE",
        headers: getAuthHeaders()
      });
      
      if (handleAuthError(response)) return;
      
      if (response.ok) {
        fetchTasks();
        if (taskToDelete) {
          addToHistory(`Deleted task: "${taskToDelete.title}"`);
        }
        setError("");
      } else {
        const errorData = await response.json();
        setError(errorData.error || "Failed to delete task");
      }
    } catch (error) {
      console.error("Error deleting task:", error);
      setError("Failed to delete task. Please try again.");
    }
  };

  const handleDrop = async (e, newStatus) => {
    const taskId = e.dataTransfer.getData("taskId");
    try {
      // Find the task to get its details before updating
      const taskToMove = Object.values(tasks).flat().find(task => task._id === taskId);
      const oldStatus = taskToMove?.status;
      
      const response = await fetch(`http://localhost:5001/Tasks/${taskId}`, {
        method: "PATCH",
        headers: getAuthHeaders(),
        body: JSON.stringify({ status: newStatus }),
      });
      
      if (handleAuthError(response)) return;
      
      if (response.ok) {
        fetchTasks();
        
        if (taskToMove && oldStatus !== newStatus) {
          const formatStatus = (status) => status.charAt(0).toUpperCase() + status.slice(1).replace(/([A-Z])/g, ' $1');
          addToHistory(`Moved task: "${taskToMove.title}" from ${formatStatus(oldStatus)} to ${formatStatus(newStatus)}`);
        }
        setError("");
      } else {
        const errorData = await response.json();
        setError(errorData.error || "Failed to update task");
      }
    } catch (error) {
      console.error("Error updating task:", error);
    }
  };

  return (
    <div className="kanban-board">
      {error && (
        <div className="error-message">
          {error}
          <button onClick={() => setError("")} className="close-error">×</button>
        </div>
      )}
      
      <div className="add-task">
        <h3 className="add-task-title">✨ Create New Task</h3>
        <textarea
          value={newTask}
          onChange={(e) => setNewTask(e.target.value)}
          placeholder="Describe your task here..."
          rows="4"
        />
        <button className="btn-add-task" onClick={handleAddTask}>
          🚀 Add Task
        </button>
      </div>

      <div className="kanban-columns">
        {["backlog", "todo", "inProgress", "done"].map((column) => (
          <div
            key={column}
            className="kanban-column"
            onDrop={(e) => handleDrop(e, column)}
            onDragOver={(e) => e.preventDefault()}
          >
            <h2 className="column-title">{column.charAt(0).toUpperCase() + column.slice(1)}</h2>
            <div className="task-list">
              {tasks[column].map((task) => (
                <TaskCard
                  key={task._id}
                  task={task}
                  onDelete={() => handleDeleteTask(task._id)}
                />
              ))}
            </div>
          </div>
        ))}
      </div>

      <TaskHistory history={history} onClearHistory={() => {
        setHistory([]);
        localStorage.removeItem('kanban-history');
      }} />
    </div>
  );
};

export default KanbanBoard;
