import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api.js';

function generateKey() {
  return crypto.randomUUID();
}

var ALLOWED_TYPES = ['image/jpeg', 'image/png', 'application/pdf'];
var MAX_SIZE = 5 * 1024 * 1024;

function AddExpensePage() {
  var navigate = useNavigate();

  var [categories, setCategories] = useState([]);
  var [categoryId, setCategoryId] = useState('');
  var [amount, setAmount] = useState('');
  var [description, setDescription] = useState('');
  var [file, setFile] = useState(null);
  var [error, setError] = useState('');
  var [submitting, setSubmitting] = useState(false);
  var [statusText, setStatusText] = useState('');
  var [idempotencyKey, setIdempotencyKey] = useState(generateKey);

  useEffect(function () {
    api.get('/categories')
      .then(function (res) {
        setCategories(res.data.data);
      })
      .catch(function () {
        setError('Failed to load categories');
      });
  }, []);

  function handleFileChange(e) {
    var selected = e.target.files[0];
    setError('');
    if (!selected) {
      setFile(null);
      return;
    }
    if (!ALLOWED_TYPES.includes(selected.type)) {
      setError('Only JPEG, PNG, and PDF files are allowed.');
      e.target.value = '';
      setFile(null);
      return;
    }
    if (selected.size > MAX_SIZE) {
      setError('File size must be 5 MB or less.');
      e.target.value = '';
      setFile(null);
      return;
    }
    setFile(selected);
  }

  async function uploadReceipt(expenseId, selectedFile) {
    setStatusText('Requesting upload URL...');
    var urlRes = await api.post('/expenses/' + expenseId + '/receipt/upload-url', {
      contentType: selectedFile.type,
      fileSize: selectedFile.size
    });

    var signedUrl = urlRes.data.signedUrl;
    var path = urlRes.data.path;

    setStatusText('Uploading bill...');
    var uploadRes = await fetch(signedUrl, {
      method: 'PUT',
      headers: {
        'Content-Type': selectedFile.type
      },
      body: selectedFile
    });

    if (!uploadRes.ok) {
      throw new Error('Failed to upload bill to storage');
    }

    setStatusText('Confirming upload...');
    await api.post('/expenses/' + expenseId + '/receipt/confirm', { path: path });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    setStatusText('Creating expense...');

    try {
      var res = await api.post('/expenses', {
        categoryId: Number(categoryId),
        amount: Number(amount),
        description: description || undefined
      }, {
        headers: {
          'Idempotency-Key': idempotencyKey
        }
      });

      var createdExpense = res.data.expense;

      if (file) {
        await uploadReceipt(createdExpense.id, file);
      }

      setIdempotencyKey(generateKey());
      navigate('/app/dashboard');
    } catch (err) {
      var message = err.response && err.response.data && err.response.data.message
        ? err.response.data.message
        : err.message || 'Failed to create expense';
      setError(message);
    } finally {
      setSubmitting(false);
      setStatusText('');
    }
  }

  return (
    <div className="panel">
      <h2>Add New Expense</h2>

      {error && <div className="alert alert-error">{error}</div>}

      <form onSubmit={handleSubmit} className="form-narrow">
        <div className="form-group">
          <label htmlFor="category">Category</label>
          <select
            id="category"
            value={categoryId}
            onChange={function (e) { setCategoryId(e.target.value); }}
            required
          >
            <option value="">Select a category</option>
            {categories.map(function (cat) {
              return <option key={cat.id} value={cat.id}>{cat.name}</option>;
            })}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="amount">Amount (₹)</label>
          <input
            id="amount"
            type="number"
            step="0.01"
            min="0.01"
            value={amount}
            onChange={function (e) { setAmount(e.target.value); }}
            required
            placeholder="e.g. 500.00"
          />
        </div>

        <div className="form-group">
          <label htmlFor="description">Description (optional)</label>
          <textarea
            id="description"
            rows="3"
            value={description}
            onChange={function (e) { setDescription(e.target.value); }}
            placeholder="e.g. Cab from office to airport"
          />
        </div>

        <div className="form-group">
          <label htmlFor="receipt">Bill / Receipt (optional, JPG/PNG/PDF max 5MB)</label>
          <input
            id="receipt"
            type="file"
            accept="image/jpeg,image/png,application/pdf"
            onChange={handleFileChange}
          />
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? (statusText || 'Submitting...') : 'Submit Expense'}
          </button>
          <button type="button" className="btn btn-secondary" onClick={function () { navigate('/app/dashboard'); }}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

export default AddExpensePage;
