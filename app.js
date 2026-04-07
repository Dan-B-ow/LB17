import { Component } from './core/component.js';
import { HashRouter } from './core/hash-router.js';
import { UsersListPage } from './pages/users-list-page.js';
import { UserDetailPage } from './pages/user-detail-page.js';

export class App extends Component {
  constructor(props = {}) {
    super(props);
    this.router = null;
  }

  didMount() {
    const outlet = this.el.querySelector('[data-router-outlet]');

    this.router = new HashRouter(outlet)
      .addRoute('/', () => new UsersListPage())
      .addRoute('/user/:login', params => new UserDetailPage(params)); // Зверни увагу на :login

    this.router.start();
  }

  willUnmount() {
    if (this.router) {
      this.router.stop();
    }
  }

  render() {
    const wrapper = document.createElement('div');
    wrapper.innerHTML = '<div data-router-outlet></div>';
    return wrapper;
  }
}