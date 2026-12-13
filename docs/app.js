"use strict";

const byId = (id) => document.getElementById(id);
const regimes = {
    MEI: "MEI",
    SIMPLES_NACIONAL: "Simples Nacional",
    LUCRO_PRESUMIDO: "Lucro Presumido",
    LUCRO_REAL: "Lucro Real",
};

const connection = byId("connection");
const newCompany = byId("new-company");
const refresh = byId("refresh");
const search = byId("search");
const regimeFilter = byId("regime-filter");
const notice = byId("notice");
const detailsDialog = byId("details-dialog");
const formDialog = byId("form-dialog");
const deleteDialog = byId("delete-dialog");
const form = byId("company-form");
const saveButton = byId("save-company");
const confirmDelete = byId("confirm-delete");

let companies = [];
let selectedCompany = null;
let editingId = null;
let deletingId = null;
let detailRequest = 0;
let apiUrl;

function getApiUrl() {
    const configuredOrigin = window.CADASTRO_CONFIG?.apiOrigin?.trim();
    const isLocal = ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname);
    if (!configuredOrigin && !isLocal) {
        throw new Error("Informe a URL do backend no arquivo config.js para conectar esta página à API.");
    }

    const url = new URL(configuredOrigin || location.origin);
    if (!["https:", "http:"].includes(url.protocol) || url.username || url.password
        || url.pathname !== "/" || url.search || url.hash) {
        throw new Error("Em config.js, informe somente a origem da API, como https://api.exemplo.com.");
    }
    if (location.protocol === "https:" && url.protocol !== "https:") {
        throw new Error("Esta página usa HTTPS. Configure uma URL HTTPS para a API.");
    }
    return new URL("/api/empresas", url);
}

async function request(method, id, body) {
    const url = id == null ? apiUrl : apiUrl.href + "/" + encodeURIComponent(id);
    const options = { method, signal: AbortSignal.timeout(15000) };
    if (body !== undefined) {
        options.headers = { "Content-Type": "application/json" };
        options.body = JSON.stringify(body);
    }

    let response;
    try {
        response = await fetch(url, options);
    } catch (error) {
        if (error.name === "TimeoutError") {
            throw new Error("A API demorou para responder. Atualize a lista antes de repetir a operação.");
        }
        throw new Error("Não foi possível acessar a API. Confira se ela está rodando e se a origem desta página tem permissão de acesso (CORS).");
    }

    if (!response.ok) {
        const contentType = response.headers.get("Content-Type") || "";
        let message;
        if (response.status < 500 && contentType.includes("json")) {
            const data = await response.json().catch(() => null);
            if (typeof data === "object" && data) {
                message = data.detail || data.message;
            }
        } else if (response.status < 500 && contentType.includes("text/plain")) {
            message = await response.text();
        }
        throw new Error(message || "A API retornou um erro (HTTP " + response.status + ").");
    }

    if (response.status === 204) return null;
    return response.json().catch(() => {
        throw new Error("A API retornou uma resposta inesperada.");
    });
}

function setConnection(state, text) {
    connection.dataset.state = state;
    connection.textContent = text;
}

function setDirectoryState(title, description = "") {
    byId("table-area").hidden = true;
    byId("directory-state").hidden = false;
    byId("state-title").textContent = title;
    byId("state-description").textContent = description;
    byId("record-count").textContent = "";
}

function setMessage(element, message = "") {
    element.textContent = message;
    element.hidden = !message;
}

function normalizedText(value) {
    return String(value ?? "").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

function withoutCnpjMask(value) {
    return String(value ?? "").trim().replace(/[.\/-]/g, "");
}

function formattedCnpj(value) {
    const raw = withoutCnpjMask(value);
    if (!/^[A-Za-z0-9]{12}[0-9]{2}$/.test(raw)) return value || "—";
    return raw.toUpperCase().replace(/^(.{2})(.{3})(.{3})(.{4})(.{2})$/, "$1.$2.$3/$4-$5");
}

function labelForRegime(value) {
    return Object.hasOwn(regimes, value) ? regimes[value] : value || "—";
}

function makeElement(tag, className, text = "") {
    const element = document.createElement(tag);
    element.className = className;
    element.textContent = text;
    return element;
}

function companyRow(company) {
    const row = document.createElement("tr");
    const companyCell = makeElement("td", "company-cell");
    companyCell.append(
        makeElement("span", "company-name", company.razaoSocial || "Sem razão social"),
        makeElement("span", "company-email", company.email || "—"),
    );

    const cnpj = makeElement("td", "cnpj-cell", formattedCnpj(company.cnpj));
    cnpj.dataset.label = "CNPJ";

    const regimeCell = document.createElement("td");
    regimeCell.dataset.label = "Regime tributário";
    const badge = makeElement("span", "regime-pill", labelForRegime(company.regimeTributario));
    badge.dataset.regime = company.regimeTributario;
    regimeCell.append(badge);

    const actions = makeElement("td", "row-actions");
    const button = makeElement("button", "button button-secondary", "Ver detalhes");
    button.type = "button";
    button.setAttribute("aria-label", "Ver detalhes de " + (company.razaoSocial || "empresa " + company.id));
    button.addEventListener("click", () => openDetails(company.id));
    actions.append(button);
    row.append(companyCell, cnpj, regimeCell, actions);
    return row;
}

function renderCompanies() {
    const query = normalizedText(search.value.trim());
    const cnpjQuery = normalizedText(withoutCnpjMask(search.value));
    const filtered = companies.filter((company) => {
        const matchesRegime = !regimeFilter.value || company.regimeTributario === regimeFilter.value;
        const matchesText = !query || [company.razaoSocial, company.email].some((value) => normalizedText(value).includes(query));
        const matchesCnpj = cnpjQuery && normalizedText(withoutCnpjMask(company.cnpj)).includes(cnpjQuery);
        return matchesRegime && (matchesText || matchesCnpj);
    });

    if (!filtered.length) {
        if (query || regimeFilter.value) {
            setDirectoryState("Nenhuma empresa encontrada", "Altere a busca ou escolha outro regime tributário.");
        } else {
            setDirectoryState("Nenhuma empresa cadastrada", "Use Nova empresa para adicionar o primeiro cadastro.");
        }
    } else {
        byId("company-rows").replaceChildren(...filtered.map(companyRow));
        byId("directory-state").hidden = true;
        byId("table-area").hidden = false;
    }
    byId("record-count").textContent = filtered.length + " de " + companies.length
        + (companies.length === 1 ? " empresa" : " empresas");
}

function setFiltersDisabled(disabled) {
    search.disabled = disabled;
    regimeFilter.disabled = disabled;
}

async function loadCompanies() {
    refresh.disabled = true;
    newCompany.disabled = true;
    setFiltersDisabled(true);
    setDirectoryState("Carregando empresas");
    try {
        const data = await request("GET");
        if (!Array.isArray(data)) throw new Error("O endpoint de listagem precisa devolver uma lista de empresas.");
        companies = data.sort((first, second) => second.id - first.id);
        setConnection("connected", "API conectada");
        newCompany.disabled = false;
        renderCompanies();
        setFiltersDisabled(false);
    } catch (error) {
        setConnection("offline", "API indisponível");
        newCompany.disabled = true;
        setDirectoryState("Não foi possível carregar as empresas", error.message);
    } finally {
        refresh.disabled = false;
    }
}

async function openDetails(id) {
    const requestId = ++detailRequest;
    selectedCompany = null;
    byId("details-fields").hidden = true;
    byId("details-actions").hidden = true;
    setMessage(byId("details-status"), "Carregando cadastro…");
    detailsDialog.showModal();

    try {
        const company = await request("GET", id);
        if (!detailsDialog.open || requestId !== detailRequest) return;

        selectedCompany = company;
        byId("detail-id").textContent = company.id;
        byId("detail-name").textContent = company.razaoSocial || "—";
        byId("detail-cnpj").textContent = formattedCnpj(company.cnpj);
        byId("detail-email").textContent = company.email || "—";
        byId("detail-regime").textContent = labelForRegime(company.regimeTributario);
        setMessage(byId("details-status"));
        byId("details-fields").hidden = false;
        byId("details-actions").hidden = false;
    } catch (error) {
        if (detailsDialog.open && requestId === detailRequest) {
            setMessage(byId("details-status"), error.message);
        }
    }
}

function openForm(company = null) {
    editingId = company?.id ?? null;
    form.reset();
    setMessage(byId("form-error"));
    byId("form-title").textContent = company ? "Editar empresa" : "Nova empresa";
    saveButton.textContent = company ? "Salvar alterações" : "Cadastrar empresa";

    if (company) {
        byId("company-name").value = company.razaoSocial ?? "";
        byId("company-cnpj").value = formattedCnpj(company.cnpj);
        byId("company-email").value = company.email ?? "";
        byId("company-regime").value = company.regimeTributario ?? "";
    }
    if (detailsDialog.open) detailsDialog.close();
    formDialog.showModal();
}

function setDialogBusy(dialog, action, busy) {
    action.disabled = busy;
    dialog.querySelectorAll("[data-close]").forEach((button) => {
        button.disabled = busy;
    });
    if (dialog === formDialog) {
        form.querySelectorAll("input, select").forEach((field) => {
            field.disabled = busy;
        });
    }
    dialog.setAttribute("aria-busy", String(busy));
}

function getFormData() {
    const data = new FormData(form);
    const cnpj = withoutCnpjMask(data.get("cnpj"));
    if (!/^[A-Za-z0-9]{12}[0-9]{2}$/.test(cnpj)) {
        throw new Error("Informe um CNPJ com 14 caracteres e dois números no final.");
    }
    const razaoSocial = String(data.get("razaoSocial")).trim();
    if (!razaoSocial) throw new Error("Informe a razão social.");
    return {
        razaoSocial,
        cnpj: cnpj.toUpperCase(),
        email: String(data.get("email")).trim(),
        regimeTributario: data.get("regimeTributario"),
    };
}

async function submitCompany(event) {
    event.preventDefault();
    if (saveButton.disabled) return;
    setMessage(byId("form-error"));
    setMessage(notice);
    const isEditing = editingId !== null;
    const actionLabel = saveButton.textContent;

    try {
        const company = getFormData();
        setDialogBusy(formDialog, saveButton, true);
        saveButton.textContent = "Salvando…";
        await request(isEditing ? "PUT" : "POST", editingId, company);
        formDialog.close();
        setMessage(notice, isEditing ? "Cadastro atualizado." : "Empresa cadastrada.");
        await loadCompanies();
    } catch (error) {
        setMessage(byId("form-error"), error.message);
    } finally {
        setDialogBusy(formDialog, saveButton, false);
        saveButton.textContent = actionLabel;
    }
}

function openDelete(company) {
    deletingId = company.id;
    byId("delete-message").textContent = "Confirme a exclusão de “" + company.razaoSocial + "”.";
    setMessage(byId("delete-error"));
    detailsDialog.close();
    deleteDialog.showModal();
}

async function deleteCompany() {
    if (confirmDelete.disabled) return;
    setMessage(byId("delete-error"));
    setMessage(notice);
    setDialogBusy(deleteDialog, confirmDelete, true);
    confirmDelete.textContent = "Excluindo…";
    try {
        await request("DELETE", deletingId);
        deleteDialog.close();
        setMessage(notice, "Empresa excluída.");
        await loadCompanies();
    } catch (error) {
        setMessage(byId("delete-error"), error.message);
    } finally {
        setDialogBusy(deleteDialog, confirmDelete, false);
        confirmDelete.textContent = "Excluir empresa";
    }
}

function start() {
    [detailsDialog, formDialog, deleteDialog].forEach((dialog) => {
        dialog.querySelectorAll("[data-close]").forEach((button) => {
            button.addEventListener("click", () => dialog.close());
        });
        dialog.addEventListener("cancel", (event) => {
            if (dialog.getAttribute("aria-busy") === "true") event.preventDefault();
        });
    });

    search.addEventListener("input", renderCompanies);
    regimeFilter.addEventListener("change", renderCompanies);
    newCompany.addEventListener("click", () => openForm());
    refresh.addEventListener("click", loadCompanies);
    form.addEventListener("submit", submitCompany);
    byId("open-edit").addEventListener("click", () => openForm(selectedCompany));
    byId("open-delete").addEventListener("click", () => openDelete(selectedCompany));
    confirmDelete.addEventListener("click", deleteCompany);

    try {
        apiUrl = getApiUrl();
        loadCompanies();
    } catch (error) {
        setConnection("offline", "API não configurada");
        setFiltersDisabled(true);
        refresh.disabled = true;
        setDirectoryState("Conecte a API de cadastro", error.message);
    }
}

start();
