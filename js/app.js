const STORAGE_KEYS = { labs: "labreserve_labs_v1", reservations: "labreserve_reservations_v1" };

const defaultLabs = [
  { id: 1, name: "Laboratório de Informática", capacity: 30, description: "Computadores para aulas práticas, programação e simulações.", icon: "▦" },
  { id: 2, name: "Laboratório de Eletrônica", capacity: 20, description: "Bancadas e componentes para atividades de circuitos.", icon: "⌁" },
  { id: 3, name: "Laboratório de Mecânica", capacity: 25, description: "Espaço para práticas de mecânica e montagem.", icon: "⚙" },
  { id: 4, name: "Laboratório de Materiais", capacity: 20, description: "Equipamentos para observação e análise de materiais.", icon: "◈" }
];

let labs = loadData(STORAGE_KEYS.labs, defaultLabs);
let reservations = loadData(STORAGE_KEYS.reservations, []);
let currentProfile = "Estudante";

function loadData(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : structuredClone(fallback);
  } catch (error) {
    return fallback.map(item => ({ ...item }));
  }
}
function saveData() {
  localStorage.setItem(STORAGE_KEYS.labs, JSON.stringify(labs));
  localStorage.setItem(STORAGE_KEYS.reservations, JSON.stringify(reservations));
}
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" }[char]));
}
function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 2800);
}
function todayLocal() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
function formatDate(date) {
  if (!date) return "—";
  const [year, month, day] = date.split("-");
  return `${day}/${month}/${year}`;
}
function getLabName(id) {
  return labs.find(lab => lab.id === Number(id))?.name || "Laboratório removido";
}
function isSlotAvailable(labId, date, time, ignoreId = null) {
  return !reservations.some(item =>
    item.id !== ignoreId &&
    item.status === "Aprovada" &&
    Number(item.labId) === Number(labId) &&
    item.date === date &&
    item.time === time
  );
}
function setPage(page) {
  if (page === "administracao" && currentProfile !== "Administrador") {
    showToast("A área administrativa é demonstrativa e só aparece no perfil administrador.");
    return;
  }
  document.querySelectorAll(".page").forEach(section => section.classList.toggle("active", section.id === `page-${page}`));
  document.querySelectorAll(".nav-link").forEach(button => button.classList.toggle("active", button.dataset.page === page));
  renderPage(page);
  window.scrollTo({ top: 0, behavior: "smooth" });
}
function renderPage(page) {
  if (page === "dashboard") renderDashboard();
  if (page === "laboratorios") renderLabs();
  if (page === "reservas") populateReservationForm();
  if (page === "minhas-reservas") renderReservations();
  if (page === "administracao") renderAdmin();
}
function renderDashboard() {
  const approved = reservations.filter(item => item.status === "Aprovada");
  document.getElementById("statsGrid").innerHTML = `
    <div class="stat-card"><span class="stat-icon">▤</span><div><strong>${labs.length}</strong><span>Laboratórios cadastrados</span></div></div>
    <div class="stat-card"><span class="stat-icon">▣</span><div><strong>${approved.length}</strong><span>Reservas aprovadas</span></div></div>
    <div class="stat-card"><span class="stat-icon">◷</span><div><strong>${labs.reduce((sum, lab) => sum + Number(lab.capacity), 0)}</strong><span>Vagas somadas</span></div></div>`;
  document.getElementById("dashboardLabs").innerHTML = labs.slice(0, 4).map(labCard).join("") || emptyState("Nenhum laboratório cadastrado.");
  const recent = [...reservations].sort((a, b) => b.createdAt - a.createdAt).slice(0, 5);
  document.getElementById("recentReservations").innerHTML = recent.length ? recent.map(item => reservationRow(item, false)).join("") : `<tr><td colspan="5">${emptyState("Ainda não há reservas cadastradas.")}</td></tr>`;
}
function labCard(lab) {
  return `<article class="lab-card"><div class="lab-symbol">${escapeHTML(lab.icon || "▤")}</div><div><h3>${escapeHTML(lab.name)}</h3><p>${escapeHTML(lab.description)}</p><div class="lab-meta"><span>♙ ${Number(lab.capacity)} pessoas</span><span>● Disponível para consulta</span></div></div></article>`;
}
function renderLabs() {
  const search = document.getElementById("labSearch").value.toLowerCase();
  const capacity = document.getElementById("capacityFilter").value;
  const filtered = labs.filter(lab => {
    const matchesName = lab.name.toLowerCase().includes(search) || lab.description.toLowerCase().includes(search);
    const matchesCapacity = !capacity || (capacity === "20" ? Number(lab.capacity) <= 20 : Number(lab.capacity) > 20);
    return matchesName && matchesCapacity;
  });
  document.getElementById("allLabs").innerHTML = filtered.map(labCard).join("") || emptyState("Nenhum laboratório encontrado.");
}
function populateReservationForm() {
  const select = document.getElementById("labSelect");
  const current = select.value;
  select.innerHTML = `<option value="">Selecione um laboratório</option>` + labs.map(lab => `<option value="${lab.id}">${escapeHTML(lab.name)}</option>`).join("");
  if (labs.some(lab => String(lab.id) === current)) select.value = current;
  document.getElementById("requesterProfile").value = currentProfile;
  const dateInput = document.getElementById("reservationDate");
  dateInput.min = todayLocal();
  updateTimeOptions();
  updateAvailabilityMessage();
}
function updateTimeOptions() {
  const timeSelect = document.getElementById("reservationTime");
  const selected = timeSelect.value;
  timeSelect.innerHTML = `<option value="">Selecione um horário</option>` +
    Array.from({ length: 10 }, (_, index) => `${String(index + 8).padStart(2, "0")}:00`)
      .map(time => `<option value="${time}">${time} – ${String(Number(time.slice(0, 2)) + 1).padStart(2, "0")}:00</option>`).join("");
  if ([...timeSelect.options].some(option => option.value === selected)) timeSelect.value = selected;
}
function updateAvailabilityMessage() {
  const labId = document.getElementById("labSelect").value;
  const date = document.getElementById("reservationDate").value;
  const time = document.getElementById("reservationTime").value;
  const message = document.getElementById("availabilityMessage");
  message.className = "availability-message";
  if (!labId || !date || !time) {
    message.textContent = "Escolha um laboratório, uma data e um horário para verificar a disponibilidade.";
    return;
  }
  if (date < todayLocal()) {
    message.classList.add("unavailable");
    message.textContent = "Não é possível reservar uma data que já passou.";
  } else if (isSlotAvailable(labId, date, time)) {
    message.classList.add("available");
    message.textContent = "✓ Horário disponível! A reserva será aprovada automaticamente.";
  } else {
    message.classList.add("unavailable");
    message.textContent = "Este horário já está reservado. Escolha outro horário.";
  }
}
function renderReservations() {
  const search = document.getElementById("reservationSearch").value.toLowerCase();
  const status = document.getElementById("statusFilter").value;
  let list = [...reservations];
  if (currentProfile !== "Administrador") list = list.filter(item => item.profile === currentProfile);
  list = list.filter(item => getLabName(item.labId).toLowerCase().includes(search) && (!status || item.status === status));
  list.sort((a, b) => b.createdAt - a.createdAt);
  document.getElementById("myReservations").innerHTML = list.length ? list.map(item => reservationRow(item, true)).join("") : `<tr><td colspan="6">${emptyState("Nenhuma reserva encontrada.")}</td></tr>`;
  document.getElementById("reservationScope").textContent = currentProfile === "Administrador" ? "Visualização administrativa: todas as reservas registradas neste navegador." : `Exibindo reservas do perfil ${currentProfile}. A troca de perfil é apenas uma simulação acadêmica.`;
}
function reservationRow(item, showAction) {
  const statusClass = item.status === "Cancelada" ? "cancelled" : "";
  const action = showAction && item.status === "Aprovada" ? `<button class="action-button" data-cancel="${item.id}">Cancelar</button>` : "—";
  return `<tr><td>${escapeHTML(getLabName(item.labId))}</td><td>${formatDate(item.date)}</td><td>${escapeHTML(item.time)} – ${String(Number(item.time.slice(0, 2)) + 1).padStart(2, "0")}:00</td><td>${escapeHTML(item.name)}</td><td><span class="status ${statusClass}">${escapeHTML(item.status)}</span></td>${showAction ? `<td>${action}</td>` : ""}</tr>`;
}
function renderAdmin() {
  document.getElementById("adminLabList").innerHTML = labs.length ? labs.map(lab => `<div class="admin-lab-item"><div><strong>${escapeHTML(lab.name)}</strong><small>${Number(lab.capacity)} vagas</small></div><button class="action-button" data-delete-lab="${lab.id}">Excluir</button></div>`).join("") : emptyState("Nenhum laboratório cadastrado.");
  const list = [...reservations].sort((a, b) => b.createdAt - a.createdAt);
  document.getElementById("adminReservations").innerHTML = list.length ? list.map(item => `<tr><td>${escapeHTML(getLabName(item.labId))}</td><td>${formatDate(item.date)}</td><td>${escapeHTML(item.time)}</td><td>${escapeHTML(item.name)}</td><td>${escapeHTML(item.profile)}</td><td><span class="status ${item.status === "Cancelada" ? "cancelled" : ""}">${escapeHTML(item.status)}</span></td></tr>`).join("") : `<tr><td colspan="6">${emptyState("Ainda não há reservas.")}</td></tr>`;
}
function emptyState(message) { return `<div class="empty-state">${escapeHTML(message)}</div>`; }

document.querySelectorAll("[data-page], [data-go]").forEach(button => {
  button.addEventListener("click", event => {
    event.preventDefault();
    setPage(button.dataset.page || button.dataset.go);
  });
});
document.getElementById("profileSelect").addEventListener("change", event => {
  currentProfile = event.target.value;
  document.body.classList.toggle("is-admin", currentProfile === "Administrador");
  document.getElementById("userAvatar").textContent = currentProfile.charAt(0);
  document.getElementById("requesterProfile").value = currentProfile;
  if (document.getElementById("page-minhas-reservas").classList.contains("active")) renderReservations();
  if (document.getElementById("page-dashboard").classList.contains("active")) renderDashboard();
  showToast(`Perfil de demonstração alterado para ${currentProfile}.`);
});
["labSearch", "capacityFilter"].forEach(id => document.getElementById(id).addEventListener("input", renderLabs));
["reservationSearch", "statusFilter"].forEach(id => document.getElementById(id).addEventListener("input", renderReservations));
["labSelect", "reservationDate", "reservationTime"].forEach(id => document.getElementById(id).addEventListener("change", updateAvailabilityMessage));

document.getElementById("reservationForm").addEventListener("submit", event => {
  event.preventDefault();
  const name = document.getElementById("requesterName").value.trim();
  const profile = document.getElementById("requesterProfile").value;
  const labId = Number(document.getElementById("labSelect").value);
  const date = document.getElementById("reservationDate").value;
  const time = document.getElementById("reservationTime").value;
  const purpose = document.getElementById("reservationPurpose").value.trim();
  if (!name || !labId || !date || !time || !purpose) return showToast("Preencha todos os campos.");
  if (date < todayLocal()) return showToast("Escolha uma data futura.");
  if (!isSlotAvailable(labId, date, time)) return showToast("Esse horário acabou de ficar indisponível. Escolha outro.");
  reservations.push({ id: Date.now(), name, profile, labId, date, time, purpose, status: "Aprovada", createdAt: Date.now() });
  saveData();
  event.target.reset();
  populateReservationForm();
  showToast("Reserva aprovada automaticamente com sucesso!");
  setPage("minhas-reservas");
});
document.getElementById("myReservations").addEventListener("click", event => {
  const button = event.target.closest("[data-cancel]");
  if (!button) return;
  const item = reservations.find(reservation => reservation.id === Number(button.dataset.cancel));
  if (!item || (currentProfile !== "Administrador" && item.profile !== currentProfile)) return showToast("Você não pode cancelar esta reserva neste perfil.");
  if (confirm("Deseja realmente cancelar esta reserva?")) {
    item.status = "Cancelada";
    saveData();
    renderReservations();
    showToast("Reserva cancelada.");
  }
});
document.getElementById("labForm").addEventListener("submit", event => {
  event.preventDefault();
  if (currentProfile !== "Administrador") return showToast("Selecione o perfil administrador.");
  const name = document.getElementById("newLabName").value.trim();
  const capacity = Number(document.getElementById("newLabCapacity").value);
  const description = document.getElementById("newLabDescription").value.trim();
  if (!name || !description || capacity < 1) return showToast("Confira os dados do laboratório.");
  labs.push({ id: Date.now(), name, capacity, description, icon: "▤" });
  saveData();
  event.target.reset();
  renderAdmin();
  showToast("Laboratório cadastrado!");
});
document.getElementById("adminLabList").addEventListener("click", event => {
  const button = event.target.closest("[data-delete-lab]");
  if (!button) return;
  if (currentProfile !== "Administrador") return showToast("Ação disponível no perfil administrador.");
  const id = Number(button.dataset.deleteLab);
  if (reservations.some(item => Number(item.labId) === id && item.status === "Aprovada")) return showToast("Não é possível excluir um laboratório com reservas ativas.");
  if (confirm("Deseja excluir este laboratório?")) {
    labs = labs.filter(lab => lab.id !== id);
    saveData();
    renderAdmin();
    showToast("Laboratório excluído.");
  }
});
document.getElementById("reservationForm").addEventListener("reset", () => setTimeout(updateAvailabilityMessage, 0));

renderDashboard();
