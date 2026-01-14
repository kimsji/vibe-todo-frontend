import { useState, useEffect } from 'react';
import { getTodos, createTodo, updateTodo, deleteTodo } from './services/api';
import './App.css';

function App() {
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // 폼 상태
  const [showForm, setShowForm] = useState(false);
  const [editingTodo, setEditingTodo] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'medium',
    dueDate: '',
  });

  // 필터 상태
  const [filter, setFilter] = useState({
    completed: undefined,
    priority: '',
    sort: 'createdAt',
  });

  // 할일 목록 불러오기
  const fetchTodos = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await getTodos(filter);
      setTodos(response.data || []);
    } catch (err) {
      // 연결 오류인 경우 더 친절한 메시지 표시
      if (err.name === 'ConnectionError' || err.message.includes('연결할 수 없습니다')) {
        setError('백엔드 서버에 연결할 수 없습니다. 네트워크 연결을 확인해주세요.');
      } else {
        setError(err.message || '할일을 불러오는데 실패했습니다.');
      }
      console.error('할일 조회 실패:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTodos();
  }, [filter.completed, filter.priority, filter.sort]);

  // 폼 초기화
  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      priority: 'medium',
      dueDate: '',
    });
    setEditingTodo(null);
    setShowForm(false);
  };

  // 할일 추가
  const handleCreate = async (e) => {
    e.preventDefault();
    
    if (!formData.title.trim()) {
      setError('제목을 입력해주세요.');
      return;
    }

    setLoading(true);
    setError('');
    
    try {
      const todoData = {
        title: formData.title,
        description: formData.description,
        priority: formData.priority,
        dueDate: formData.dueDate || null,
      };

      await createTodo(todoData);
      resetForm();
      fetchTodos();
    } catch (err) {
      setError(err.message || '할일 추가에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  // 할일 수정
  const handleUpdate = async (e) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      setError('제목을 입력해주세요.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const todoData = {
        title: formData.title,
        description: formData.description,
        priority: formData.priority,
        dueDate: formData.dueDate || null,
        completed: editingTodo.completed,
      };

      await updateTodo(editingTodo._id, todoData);
      resetForm();
      fetchTodos();
    } catch (err) {
      setError(err.message || '할일 수정에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  // 완료 상태 토글
  const handleToggleComplete = async (todo) => {
    setLoading(true);
    setError('');

    try {
      await updateTodo(todo._id, {
        completed: !todo.completed,
      });
      fetchTodos();
    } catch (err) {
      setError(err.message || '상태 변경에 실패했습니다.');
      setLoading(false);
    }
  };

  // 할일 삭제
  const handleDelete = async (id) => {
    if (!window.confirm('정말 삭제하시겠습니까?')) {
      return;
    }

    setLoading(true);
    setError('');

    try {
      await deleteTodo(id);
      fetchTodos();
    } catch (err) {
      setError(err.message || '할일 삭제에 실패했습니다.');
      setLoading(false);
    }
  };

  // 수정 모드 시작
  const handleEdit = (todo) => {
    setEditingTodo(todo);
    setFormData({
      title: todo.title,
      description: todo.description || '',
      priority: todo.priority || 'medium',
      dueDate: todo.dueDate ? todo.dueDate.split('T')[0] : '',
    });
    setShowForm(true);
  };

  // 우선순위 색상
  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high':
        return '#ef4444';
      case 'medium':
        return '#f59e0b';
      case 'low':
        return '#10b981';
      default:
        return '#6b7280';
    }
  };

  // 우선순위 텍스트
  const getPriorityText = (priority) => {
    switch (priority) {
      case 'high':
        return '높음';
      case 'medium':
        return '보통';
      case 'low':
        return '낮음';
      default:
        return priority;
    }
  };

  // 날짜 포맷
  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <div className="app">
      <div className="container">
        <header className="header">
          <h1>할일 관리</h1>
          <p className="subtitle">일정을 효율적으로 관리하세요</p>
        </header>

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        {/* 필터 섹션 */}
        <div className="filter-section">
          <div className="filter-group">
            <label>완료 상태:</label>
            <select
              value={filter.completed === undefined ? 'all' : filter.completed.toString()}
              onChange={(e) => {
                const value = e.target.value;
                setFilter({
                  ...filter,
                  completed: value === 'all' ? undefined : value === 'true',
                });
              }}
            >
              <option value="all">전체</option>
              <option value="false">미완료</option>
              <option value="true">완료</option>
            </select>
          </div>

          <div className="filter-group">
            <label>우선순위:</label>
            <select
              value={filter.priority}
              onChange={(e) =>
                setFilter({ ...filter, priority: e.target.value })
              }
            >
              <option value="">전체</option>
              <option value="high">높음</option>
              <option value="medium">보통</option>
              <option value="low">낮음</option>
            </select>
          </div>

          <div className="filter-group">
            <label>정렬:</label>
            <select
              value={filter.sort}
              onChange={(e) => setFilter({ ...filter, sort: e.target.value })}
            >
              <option value="createdAt">최신순</option>
              <option value="priority">우선순위순</option>
            </select>
          </div>

          <button
            className="btn btn-primary"
            onClick={() => setShowForm(!showForm)}
          >
            {showForm ? '취소' : '+ 새 할일 추가'}
          </button>
        </div>

        {/* 추가/수정 폼 */}
        {showForm && (
          <div className="form-container">
            <h2>{editingTodo ? '할일 수정' : '새 할일 추가'}</h2>
            <form onSubmit={editingTodo ? handleUpdate : handleCreate}>
              <div className="form-group">
                <label htmlFor="title">
                  제목 <span className="required">*</span>
                </label>
                <input
                  type="text"
                  id="title"
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  placeholder="할일 제목을 입력하세요"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="description">설명</label>
                <textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  placeholder="상세 설명을 입력하세요 (선택사항)"
                  rows="3"
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="priority">우선순위</label>
                  <select
                    id="priority"
                    value={formData.priority}
                    onChange={(e) =>
                      setFormData({ ...formData, priority: e.target.value })
                    }
                  >
                    <option value="low">낮음</option>
                    <option value="medium">보통</option>
                    <option value="high">높음</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="dueDate">마감일</label>
                  <input
                    type="date"
                    id="dueDate"
                    value={formData.dueDate}
                    onChange={(e) =>
                      setFormData({ ...formData, dueDate: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="form-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={resetForm}
                >
                  취소
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={loading}
                >
                  {loading ? '처리 중...' : editingTodo ? '수정' : '추가'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* 할일 목록 */}
        <div className="todos-container">
          {loading && !todos.length ? (
            <div className="loading">로딩 중...</div>
          ) : todos.length === 0 ? (
            <div className="empty-state">
              <p>할일이 없습니다.</p>
              <p className="empty-hint">새 할일을 추가해보세요!</p>
            </div>
          ) : (
            <div className="todos-list">
              {todos.map((todo) => (
                <div
                  key={todo._id}
                  className={`todo-item ${todo.completed ? 'completed' : ''}`}
                >
                  <div className="todo-content">
                    <div className="todo-header">
                      <label className="checkbox-container">
                        <input
                          type="checkbox"
                          checked={todo.completed || false}
                          onChange={() => handleToggleComplete(todo)}
                          disabled={loading}
                        />
                        <span className="checkmark"></span>
                        <h3 className={todo.completed ? 'completed-title' : ''}>
                          {todo.title}
                        </h3>
                      </label>
                      <span
                        className="priority-badge"
                        style={{
                          backgroundColor: getPriorityColor(todo.priority),
                        }}
                      >
                        {getPriorityText(todo.priority)}
                      </span>
                    </div>

                    {todo.description && (
                      <p className="todo-description">{todo.description}</p>
                    )}

                    <div className="todo-footer">
                      {todo.dueDate && (
                        <span className="due-date">
                          📅 {formatDate(todo.dueDate)}
                        </span>
                      )}
                      <span className="created-date">
                        생성: {formatDate(todo.createdAt)}
                      </span>
                    </div>
                  </div>

                  <div className="todo-actions">
                    <button
                      className="btn btn-edit"
                      onClick={() => handleEdit(todo)}
                      disabled={loading}
                    >
                      수정
                    </button>
                    <button
                      className="btn btn-delete"
                      onClick={() => handleDelete(todo._id)}
                      disabled={loading}
                    >
                      삭제
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
