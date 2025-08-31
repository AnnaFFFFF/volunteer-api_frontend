import { fetchData, createLoader } from '../app.js';

export function initParticipationTab() {
  const tabContent = document.getElementById('participation');
  
  tabContent.innerHTML = `
    <div class="controls">
      <button id="loadParticipation">Обновить список</button>
      <form id="participationForm">
        <h3>Зарегистрировать участие</h3>
        <select id="volunteerId" required>
          <option value="">Выберите волонтёра</option>
        </select>
        <select id="eventId" required>
          <option value="">Выберите мероприятие</option>
        </select>
        <select id="status">
          <option value="registered">Зарегистрирован</option>
          <option value="confirmed">Подтверждён</option>
          <option value="cancelled">Отменён</option>
        </select>
        <label>
          <input type="checkbox" id="attended"> Присутствовал
        </label>
        <button type="submit">Сохранить</button>
      </form>
    </div>
    <div id="participationList" class="data-table"></div>
  `;

  const loadBtn = document.getElementById('loadParticipation');
  const form = document.getElementById('participationForm');
  const list = document.getElementById('participationList');
  const volunteerSelect = document.getElementById('volunteerId');
  const eventSelect = document.getElementById('eventId');

  async function loadDropdowns() {
    try {
      const [volunteers, events] = await Promise.all([
        fetchData('http://localhost:3000/api/volunteers'),
        fetchData('http://localhost:3000/api/events')
      ]);

      volunteerSelect.innerHTML = `
        <option value="">Выберите волонтёра</option>
        ${volunteers.map(v => `<option value="${v.id}">${v.name}</option>`).join('')}
      `;

      eventSelect.innerHTML = `
        <option value="">Выберите мероприятие</option>
        ${events.map(e => `<option value="${e.id}">${e.title}</option>`).join('')}
      `;
    } catch (error) {
      console.error('Ошибка загрузки данных:', error);
    }
  }

  async function loadParticipation() {
    try {
      list.innerHTML = '';
      list.appendChild(createLoader());
      
      const participation = await fetchData('http://localhost:3000/api/participation');
      renderParticipation(participation);
    } catch (error) {
      alert('Ошибка загрузки участия: ' + error.message);
    }
  }

  function renderParticipation(participation) {
    list.innerHTML = `
      <table>
        <thead>
          <tr>
            <th>Волонтёр</th>
            <th>Мероприятие</th>
            <th>Статус</th>
            <th>Присутствие</th>
            <th>Действия</th>
          </tr>
        </thead>
        <tbody>
          ${participation.map(p => `
            <tr data-volunteer-id="${p.volunteer_id}" data-event-id="${p.event_id}">
              <td>${p.volunteer_name}</td>
              <td>${p.event_title}</td>
              <td>${getStatusBadge(p.status)}</td>
              <td>${p.attended ? '✅' : '❌'}</td>
              <td>
                <button class="edit-btn">✏️</button>
                <button class="delete-btn">🗑️</button>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;
  }

  function getStatusBadge(status) {
    const badges = {
      registered: '<span class="badge blue">Зарегистрирован</span>',
      confirmed: '<span class="badge green">Подтверждён</span>',
      cancelled: '<span class="badge red">Отменён</span>'
    };
    return badges[status] || status;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      const newParticipation = {
        volunteer_id: document.getElementById('volunteerId').value,
        event_id: document.getElementById('eventId').value,
        status: document.getElementById('status').value,
        attended: document.getElementById('attended').checked
      };

      await fetchData('http://localhost:3000/api/participation', {
        method: 'POST',
        body: JSON.stringify(newParticipation)
      });

      form.reset();
      loadParticipation();
    } catch (error) {
      alert('Ошибка сохранения участия: ' + error.message);
    }
  }

  loadDropdowns();
  loadBtn.addEventListener('click', loadParticipation);
  form.addEventListener('submit', handleSubmit);
}