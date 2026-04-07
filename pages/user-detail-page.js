import { Component } from '../core/component.js';
import { store, loadUserDetails } from '../core/store.js';

export class UserDetailPage extends Component {
  constructor(props = {}) {
    super(props);
    this.login = props.login; // Отримуємо login з роутера
    this.state = store.getState();
    this.unsubscribe = null;
  }

  didMount() {
    this.unsubscribe = store.subscribe(() => {
      this.setState(store.getState());
    });

    // Запускаємо thunk для конкретного юзера
    store.dispatch(loadUserDetails(this.login));
  }

  willUnmount() {
    if (this.unsubscribe) {
      this.unsubscribe();
    }
  }

  render() {
    const { userDetails, loading, error } = this.state;
    const user = userDetails[this.login]; // Дістаємо дані саме цього юзера

    const wrapper = document.createElement('div');
    wrapper.className = 'container';

    if (loading && !user) {
      wrapper.innerHTML = '<h2>⏳ Завантаження деталей...</h2>';
      return wrapper;
    }

    if (error) {
      wrapper.innerHTML = `<h2 style="color: red;">❌ Помилка: ${error}</h2><a href="#/">← Назад</a>`;
      return wrapper;
    }

    if (!user) return wrapper;

    wrapper.innerHTML = `
      <header style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
        <h1>Деталі: ${user.login}</h1>
        <a href="#/" class="secondary-btn" style="text-decoration: none;">← На головну</a>
      </header>

      <div class="card" style="display: flex; gap: 20px; align-items: flex-start;">
        <img src="${user.avatar_url}" alt="${user.login}" style="width: 200px; border-radius: 8px;">
        <div>
          <h2>${user.name || user.login}</h2>
          ${user.bio ? `<p><em>${user.bio}</em></p>` : ''}
          <ul style="list-style: none; padding: 0; line-height: 1.8;">
            <li><strong>🌍 Локація:</strong> ${user.location || 'Не вказано'}</li>
            <li><strong>🏢 Компанія:</strong> ${user.company || 'Не вказано'}</li>
            <li><strong>👥 Підписники:</strong> ${user.followers}</li>
            <li><strong>👀 Підписок:</strong> ${user.following}</li>
            <li><strong>📦 Публічні репозиторії:</strong> ${user.public_repos}</li>
          </ul>
          <a href="${user.html_url}" target="_blank" class="primary-btn" style="display: inline-block; margin-top: 15px; text-decoration: none;">Профіль на GitHub</a>
        </div>
      </div>
    `;

    return wrapper;
  }
}