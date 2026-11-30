import { useState, useEffect } from 'react';
import api from '../services/api.js';

function AdminPage() {
  var [users, setUsers] = useState([]);
  var [edits, setEdits] = useState({});
  var [loading, setLoading] = useState(true);
  var [error, setError] = useState('');
  var [message, setMessage] = useState('');
  var [savingId, setSavingId] = useState(null);

  useEffect(function () {
    fetchUsers();
  }, []);

  function fetchUsers() {
    setLoading(true);
    setError('');
    api.get('/admin/users')
      .then(function (res) {
        var list = res.data.data;
        setUsers(list);
        var initialEdits = {};
        list.forEach(function (u) {
          initialEdits[u.id] = {
            role: u.role,
            managerId: u.manager_id ? String(u.manager_id) : ''
          };
        });
        setEdits(initialEdits);
      })
      .catch(function (err) {
        var msg = err.response && err.response.data && err.response.data.message
          ? err.response.data.message
          : 'Failed to load users';
        setError(msg);
      })
      .finally(function () {
        setLoading(false);
      });
  }

  function handleFieldChange(userId, field, value) {
    setEdits(function (prev) {
      var updated = Object.assign({}, prev);
      updated[userId] = Object.assign({}, prev[userId]);
      updated[userId][field] = value;
      return updated;
    });
  }

  function handleSave(userId) {
    setError('');
    setMessage('');
    setSavingId(userId);

    var edit = edits[userId];
    var payload = {
      role: edit.role,
      managerId: edit.managerId ? Number(edit.managerId) : null
    };

    api.patch('/admin/users/' + userId, payload)
      .then(function () {
        setMessage('User #' + userId + ' updated successfully');
        fetchUsers();
      })
      .catch(function (err) {
        var msg = err.response && err.response.data && err.response.data.message
          ? err.response.data.message
          : 'Failed to update user';
        setError(msg);
      })
      .finally(function () {
        setSavingId(null);
      });
  }

  var managers = users.filter(function (u) {
    return u.role === 'MANAGER' || u.role === 'ADMIN';
  });

  if (loading) {
    return <div className="loading">Loading users...</div>;
  }

  return (
    <div className="page">
      <h2>Admin - User Management</h2>

      {error && <div className="alert alert-error">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Assigned Manager</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {users.map(function (u) {
              var edit = edits[u.id] || { role: u.role, managerId: '' };
              return (
                <tr key={u.id}>
                  <td>{u.id}</td>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>
                    <select
                      value={edit.role}
                      onChange={function (e) { handleFieldChange(u.id, 'role', e.target.value); }}
                      style={{ padding: '6px 8px', fontSize: '13px', borderRadius: '4px', border: '1px solid #d1d5db' }}
                    >
                      <option value="EMPLOYEE">EMPLOYEE</option>
                      <option value="MANAGER">MANAGER</option>
                      <option value="ADMIN">ADMIN</option>
                    </select>
                  </td>
                  <td>
                    <select
                      value={edit.managerId}
                      onChange={function (e) { handleFieldChange(u.id, 'managerId', e.target.value); }}
                      style={{ padding: '6px 8px', fontSize: '13px', borderRadius: '4px', border: '1px solid #d1d5db' }}
                    >
                      <option value="">None</option>
                      {managers.filter(function (m) { return m.id !== u.id; }).map(function (m) {
                        return (
                          <option key={m.id} value={String(m.id)}>
                            {m.name} ({m.role})
                          </option>
                        );
                      })}
                    </select>
                  </td>
                  <td>
                    <button
                      className="btn btn-small btn-primary"
                      disabled={savingId === u.id}
                      onClick={function () { handleSave(u.id); }}
                    >
                      {savingId === u.id ? 'Saving...' : 'Save'}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default AdminPage;
