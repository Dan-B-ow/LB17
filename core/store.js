// ==========================================
// 1. КОНСТАНТИ ТА MIDDLEWARES
// ==========================================
const STORAGE_KEY = 'github_spa_state';

export const thunkMiddleware = (store) => (next) => (action) => {
  if (typeof action === 'function') {
    // Тут ми передаємо dispatch та getState у thunk
    return action(store.dispatch, store.getState);
  }
  return next(action);
};

export const loggerMiddleware = (store) => (next) => (action) => {
  console.group(`Action: ${action.type || 'ASYNC'}`);
  const result = next(action);
  console.log('New State:', store.getState());
  console.groupEnd();
  return result;
};

export const persistenceMiddleware = (store) => (next) => (action) => {
  const result = next(action);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(store.getState()));
  return result;
};

// ==========================================
// 2. КЛАС STORE (З ВИПРАВЛЕННЯМ)
// ==========================================
export class Store {
  constructor(reducer, initialState = {}) {
    this.reducer = reducer;
    this.state = initialState;
    this.listeners = [];
    
    // ВАЖЛИВО: Прив'язуємо обидва методи до контексту класу
    this.dispatch = this.dispatch.bind(this);
    this.getState = this.getState.bind(this); 
  }

  getState() {
    return this.state;
  }

  dispatch(action) {
    this.state = this.reducer(this.state, action);
    this.listeners.forEach(listener => listener());
  }

  subscribe(listener) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  applyMiddleware(...middlewares) {
    const originalDispatch = this.dispatch;
    const chain = middlewares.map(mw => mw(this));
    
    this.dispatch = chain.reduceRight(
      (next, mw) => mw(next),
      originalDispatch
    );
  }
}

// ==========================================
// 3. ІНІЦІАЛІЗАЦІЯ ТА THUNKS
// ==========================================
const initialState = {
  users: [],
  userDetails: {},
  loading: false,
  error: null
};

function githubReducer(state, action) {
  switch (action.type) {
    case 'LOAD_START': return { ...state, loading: true, error: null };
    case 'LOAD_USERS_SUCCESS': return { ...state, loading: false, users: action.payload };
    case 'LOAD_USER_SUCCESS': return { 
      ...state, 
      loading: false, 
      userDetails: { ...state.userDetails, [action.payload.login]: action.payload } 
    };
    case 'ERROR': return { ...state, loading: false, error: action.payload };
    default: return state;
  }
}

const loadSavedState = () => {
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved ? JSON.parse(saved) : undefined;
};

export const store = new Store(githubReducer, loadSavedState() || initialState);
store.applyMiddleware(thunkMiddleware, loggerMiddleware, persistenceMiddleware);

// Thunk для списку
export const loadUsersFromGitHub = () => async (dispatch, getState) => {
  if (getState().users.length > 0) return; // Кешування
  
  dispatch({ type: 'LOAD_START' });
  try {
    const res = await fetch('https://api.github.com/users?per_page=100');
    const data = await res.json();
    dispatch({ type: 'LOAD_USERS_SUCCESS', payload: data });
  } catch (e) {
    dispatch({ type: 'ERROR', payload: e.message });
  }
};

// Thunk для деталей
export const loadUserDetails = (login) => async (dispatch, getState) => {
  if (getState().userDetails[login]) return; // Кешування
  
  dispatch({ type: 'LOAD_START' });
  try {
    const res = await fetch(`https://api.github.com/users/${login}`);
    const data = await res.json();
    dispatch({ type: 'LOAD_USER_SUCCESS', payload: data });
  } catch (e) {
    dispatch({ type: 'ERROR', payload: e.message });
  }
};