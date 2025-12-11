import React from "react";
import PropTypes from "prop-types";
import './TaskHistory.css';

const TaskHistory = ({ history, onClearHistory }) => {
  // Show only the last 10 entries, most recent first
  const recentHistory = history.slice(-10).reverse();
  
  return (
    <div className="task-history">
      <h3>Recent Activity ({history.length} total)</h3>
      {recentHistory.length === 0 ? (
        <p className="no-history">No activity yet. Start by adding or moving tasks!</p>
      ) : (
        <ul>
          {recentHistory.map((entry, index) => (
            <li key={index}>{entry}</li>
          ))}
        </ul>
      )}
      {history.length > 0 && (
        <button onClick={onClearHistory}>Clear History</button>
      )}
    </div>
  );
};

TaskHistory.propTypes = {
  history: PropTypes.arrayOf(PropTypes.string).isRequired,
  onClearHistory: PropTypes.func.isRequired,
};

export default TaskHistory;
