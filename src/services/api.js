// 환경 변수에서 API Base URL 가져오기 (기본값: Heroku 배포 주소)
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://vibe-todo-backend90-1bb0637a619a.herokuapp.com';

/**
 * API 요청 헬퍼 함수
 */
async function apiRequest(endpoint, options = {}) {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || data.message || '요청에 실패했습니다.');
    }

    return data;
  } catch (error) {
    // 네트워크 연결 오류 처리
    if (error.message === 'Failed to fetch' || error.name === 'TypeError') {
      const connectionError = new Error('백엔드 서버에 연결할 수 없습니다. 네트워크 연결을 확인하세요.');
      connectionError.name = 'ConnectionError';
      console.error('API 요청 오류:', connectionError.message);
      throw connectionError;
    }
    
    console.error('API 요청 오류:', error);
    throw error;
  }
}

/**
 * 모든 할일 조회
 */
export async function getTodos(filters = {}) {
  const { completed, priority, sort } = filters;
  const params = new URLSearchParams();
  
  if (completed !== undefined) params.append('completed', completed);
  if (priority) params.append('priority', priority);
  if (sort) params.append('sort', sort);

  const queryString = params.toString();
  const endpoint = queryString ? `/api/todos?${queryString}` : '/api/todos';
  
  return apiRequest(endpoint);
}

/**
 * 할일 추가
 */
export async function createTodo(todoData) {
  return apiRequest('/api/todos', {
    method: 'POST',
    body: JSON.stringify(todoData),
  });
}

/**
 * 할일 수정
 */
export async function updateTodo(id, todoData) {
  return apiRequest(`/api/todos/${id}`, {
    method: 'PUT',
    body: JSON.stringify(todoData),
  });
}

/**
 * 할일 삭제
 */
export async function deleteTodo(id) {
  return apiRequest(`/api/todos/${id}`, {
    method: 'DELETE',
  });
}
