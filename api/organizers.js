import { fetchData, createLoader } from '../app.js';

export function initOrganizersTab() {
  const tabContent = document.getElementById('organizers');
  
  tabContent.innerHTML = `
    <div class="controls">
      <button id="loadOrganizers">Обновить список</button>
      <form id="organizerForm">
        <h3>Добавить организатора</h3>
        <input type="text" id="name" placeholder="Название" required>
        <input type="email" id="contactEmail" placeholder="Контактный email" required>
        <button type="submit">Сохранить</button>
      </form>
    </div>
    <div id="organizersList" class="data-grid"></div>
  `;

  const loadBtn = document.getElementById('loadOrganizers');
  const form = document.getElementById('organizerForm');
  const list = document.getElementById('organizersList');

  async function loadOrganizers() {
    try {
      list.innerHTML = '';
      list.appendChild(createLoader());
      
      const organizers = await fetchData('http://localhost:3000/api/organizers');
      renderOrganizers(organizers);
    } catch (error) {
      alert('Ошибка загрузки организаторов: ' + error.message);
    }
  }

  function renderOrganizers(organizers) {
    list.innerHTML = organizers.map(org => `
      <div class="card" data-id="${org.id}">
        <h3>${org.name}</h3>
        <p>✉️ ${org.contact_email}</p>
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
      const newOrganizer = {
        name: document.getElementById('name').value,
        contact_email: document.getElementById('contactEmail').value
      };

      await fetchData('http://localhost:3000/api/organizers', {
        method: 'POST',
        body: JSON.stringify(newOrganizer)
      });

      form.reset();
      loadOrganizers();
    } catch (error) {
      alert('Ошибка сохранения организатора: ' + error.message);
    }
  }

  loadBtn.addEventListener('click', loadOrganizers);
  form.addEventListener('submit', handleSubmit);
}