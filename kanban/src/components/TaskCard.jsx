import React, { useState } from "react";
import PropTypes from "prop-types";

const TaskCard = ({ task, onDelete }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const handleExpand = () => {
    setIsExpanded(!isExpanded);
  };

  const handleDragStart = (e) => {
    e.dataTransfer.setData("taskId", task._id);
  };

  return (
    <div
      className={`task-card ${isExpanded ? "expanded" : ""}`}
      draggable
      onDragStart={handleDragStart}
      onClick={handleExpand} // Click to toggle expanded view
    >
      <span className="task-text">{task.title}</span>
      <button 
        className="delete-btn" 
        onClick={(e) => {
          e.stopPropagation(); // Prevent expanding when clicking delete
          onDelete();
        }}
      >
        Delete
      </button>

      {isExpanded && (
        <div className="task-details">
          <p>Status: {task.status}</p>
          <p>ID: {task._id}</p>
        </div>
      )}
    </div>
  );
};

TaskCard.propTypes = {
  task: PropTypes.object.isRequired,
  onDelete: PropTypes.func.isRequired,
};

export default TaskCard;
