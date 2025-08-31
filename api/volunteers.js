import { fetchData, createLoader } from '../app.js';

export function initVolunteersTab() {
  const tabContent = document.getElementById('volunteers');
  
  // Генерация интерфейса
  tabContent.innerHTML = `
    <div class="controls">
      <button id="loadVolunteers">Обновить список</button>
      <form id="volunteerForm">
        <h3>Добавить волонтёра</h3>
        <input type="text" id="name" placeholder="Имя" required>
        <input type="email" id="email" placeholder="Email" required>
        <input type="tel" id="phone" placeholder="Телефон">
        <button type="submit">Сохранить</button>
      </form>
    </div>
    <div id="volunteersList" class="data-grid"></div>
  `;

  // Логика работы
  const loadBtn = document.getElementById('loadVolunteers');
  const form = document.getElementById('volunteerForm');
  const list = document.getElementById('volunteersList');

  loadBtn.addEventListener('click', loadVolunteers);
  form.addEventListener('submit', handleSubmit);

  async function loadVolunteers() {
    try {
      list.innerHTML = '';
      const loader = createLoader();
      list.appendChild(loader);
      
      const volunteers = await fetchData('http://localhost:3000/api/volunteers');
      renderVolunteers(volunteers);
    } catch (error) {
      alert('Ошибка загрузки: ' + error.message);
    }
  }

  function renderVolunteers(volunteers) {
    list.innerHTML = volunteers.map(volunteer => `
      <div class="card" data-id="${volunteer.id}">
        <h3>${volunteer.name}</h3>
        <p>✉️ ${volunteer.email}</p>
        ${volunteer.phone ? `<p>📞 ${volunteer.phone}</p>` : ''}
        <p>📅 ${new Date(volunteer.registration_date).toLocaleDateString()}</p>
        <div class="actions">
          <button class="edit-btn">✏️</button>
          <button class="delete-btn">🗑️</button>
        </div>
      </div>
    `).join('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      const newVolunteer = {
        name: document.getElementById('name').value,
        email: document.getElementById('email').value,
        phone: document.getElementById('phone').value || null
      };

      await fetchData('http://localhost:3000/api/volunteers', {
        method: 'POST',
        body: JSON.stringify(newVolunteer)
      });

      form.reset();
      loadVolunteers();
    } catch (error) {
      alert('Ошибка сохранения: ' + error.message);
    }
  }
}