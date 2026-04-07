import { Component } from '../core/component.js';
import { store, loadUsersFromGitHub } from '../core/store.js';

export class UsersListPage extends Component {
  constructor(props = {}) {
    super(props);
    this.state = store.getState();
    this.unsubscribe = null;
  }

  didMount() {
    // Підписуємося на оновлення стейту
    this.unsubscribe = store.subscribe(() => {
      this.setState(store.getState());
    });

    // Запускаємо thunk (він сам вирішить, робити fetch чи брати з кешу)
    store.dispatch(loadUsersFromGitHub());
  }

  willUnmount() {
    if (this.unsubscribe) {
      this.unsubscribe();
    }
  }

  render() {
    const { users, loading, error } = this.state;
    const wrapper = document.createElement('div');
    wrapper.className = 'container';

    if (loading) {
      wrapper.innerHTML = '<h2>⏳ Завантаження користувачів...</h2>';
      return wrapper;
    }

    if (error) {
      wrapper.innerHTML = `<h2 style="color: red;">❌ Помилка: ${error}</h2>`;
      return wrapper;
    }

    wrapper.innerHTML = `
      <h1>Користувачі GitHub</h1>
      <div class="users-grid" style="display: flex; flex-wrap: wrap; gap: 15px;">
        ${users.map(user => `
          <div class="card" style="width: 200px; text-align: center; border: 1px solid #ddd; padding: 10px; border-radius: 8px;">
            <img src="${user.avatar_url}" alt="${user.login}" style="width: 100px; border-radius: 50%;">
            <h3>${user.login}</h3>
            <a href="#/user/${user.login}" class="primary-btn" style="display: block; margin-top: 10px; text-decoration: none;">Деталі</a>
          </div>
        `).join('')}
      </div>
    `;

    return wrapper;
  }
}