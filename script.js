let allUsersData = [];
const API_URL = 'https://jsonplaceholder.typicode.com/users';
const loadingStatusText = 'Đang tải dữ liệu...';

const loadBtn = document.getElementById('load-btn');
const searchBtn = document.getElementById('search-btn');
const searchInput = document.getElementById('search-input');
const userList = document.getElementById('user-list');
const errorDisplay = document.getElementById('error');
const userDetailSection = document.getElementById('user-detail');
const detailContent = document.getElementById('detail-content');

const renderList = (users) => {
    userList.innerHTML = '';
    errorDisplay.innerHTML = '';
    userDetailSection.classList.add('hidden');

    if (users.length === 0) {
        renderError('Không tìm thấy người dùng nào.', true);
        return;
    }

    const fragment = document.createDocumentFragment();
    users.forEach(user => {
        const li = document.createElement('li');
        li.dataset.userId = user.id;

        li.textContent = `${user.name} – ${user.company.name}`;

        li.addEventListener('click', () => showDetail(user.id));

        fragment.appendChild(li);
    });

    userList.appendChild(fragment);
};

const renderError = (message, isError = false) => {
    errorDisplay.textContent = message;
    errorDisplay.style.color = isError ? 'red' : 'inherit';
};

const showDetail = (userId) => {
    const user = allUsersData.find(u => u.id === userId);

    if (!user) {
        renderError('Không tìm thấy chi tiết người dùng này.', true);
        return;
    }

    errorDisplay.innerHTML = '';

    const { name, email, phone, company, address } = user;

    detailContent.innerHTML = `
        <p><strong>Họ tên:</strong> ${name}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Số điện thoại:</strong> ${phone}</p>
        <p><strong>Tên công ty:</strong> ${company.name}</p>
        <p><strong>Địa chỉ (street, city):</strong> ${address.street}, ${address.city}</p>
    `;

    userDetailSection.classList.remove('hidden');
};

const filterUsers = () => {
    if (allUsersData.length === 0) {
        renderError('Vui lòng tải dữ liệu trước.', true);
        return;
    }

    const keyword = searchInput.value.trim().toLowerCase();

    if (!keyword) {
        renderList(allUsersData);
        return;
    }

    const filteredUsers = allUsersData.filter(user => {
        const searchTarget = `${user.name} ${user.email} ${user.company.name} ${user.address.street} ${user.address.city}`.toLowerCase();

        return searchTarget.includes(keyword);
    });

    renderList(filteredUsers);
};

const fetchUsers = async () => {
    userList.innerHTML = '';
    errorDisplay.innerHTML = '';
    userDetailSection.classList.add('hidden');

    loadBtn.disabled = true;
    loadBtn.textContent = loadingStatusText;

    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error(`Không thể tải dữ liệu, vui lòng thử lại! (Status: ${response.status})`);
        }

        const users = await response.json();

        allUsersData = users;

        renderList(allUsersData);

        renderError(`Tải thành công ${allUsersData.length} người dùng.`, false);

    } catch (error) {
        console.error('Lỗi khi tải dữ liệu:', error);
        renderError('Không thể tải dữ liệu, vui lòng thử lại!', true);

    } finally {
        loadBtn.disabled = false;
        loadBtn.textContent = 'Tải dữ liệu';
    }
};

loadBtn.addEventListener('click', fetchUsers);

searchBtn.addEventListener('click', filterUsers);

searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        filterUsers();
    }
});