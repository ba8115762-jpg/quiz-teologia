// Sample questions data
const defaultQuestions = [
    {
        id: 1,
        text: "Qual é o primeiro livro da Bíblia?",
        options: {
            A: "Gênesis",
            B: "Êxodo",
            C: "Levítico",
            D: "Deuteronômio"
        },
        correctAnswer: "A"
    },
    {
        id: 2,
        text: "Quem foi jogado na cova dos leões por causa de sua fé?",
        options: {
            A: "Josué",
            B: "Davi",
            C: "Daniel",
            D: "Jeremias"
        },
        correctAnswer: "C"
    },
    {
        id: 3,
        text: "Quantos discípulos Jesus escolheu?",
        options: {
            A: "7",
            B: "10",
            C: "12",
            D: "15"
        },
        correctAnswer: "C"
    }
];

// Application state
const state = {
    currentScreen: 'studentLogin',
    currentUser: null,
    questions: [],
    currentQuestionIndex: 0,
    userAnswers: {},
    students: [],
    activeQuizzes: 0,
    teacherLoggedIn: false,
    editingQuestionId: null
};

// Load questions from localStorage
function loadQuestionsFromStorage() {
    const storedQuestions = localStorage.getItem('teologiaQuizQuestions');
    if (storedQuestions) {
        state.questions = JSON.parse(storedQuestions);
    } else {
        state.questions = [...defaultQuestions];
        saveQuestionsToStorage();
    }
}

// Save questions to localStorage
function saveQuestionsToStorage() {
    localStorage.setItem('teologiaQuizQuestions', JSON.stringify(state.questions));
}

// DOM Elements
const studentLoginScreen = document.getElementById('studentLoginScreen');
const teacherLoginScreen = document.getElementById('teacherLoginScreen');
const quizScreen = document.getElementById('quizScreen');
const resultsScreen = document.getElementById('resultsScreen');
const teacherDashboard = document.getElementById('teacherDashboard');
const teacherPanel = document.getElementById('teacherPanel');
const questionModal = document.getElementById('questionModal');

// Login buttons
document.getElementById('studentLoginBtn').addEventListener('click', () => {
    showScreen('studentLogin');
});

document.getElementById('teacherLoginBtn').addEventListener('click', () => {
    showScreen('teacherLogin');
});

// Student login
document.getElementById('studentLogin').addEventListener('click', () => {
    const name = document.getElementById('studentName').value.trim();
    const phone = document.getElementById('studentPhone').value.trim();
    if (name && phone) {
        state.currentUser = { name, phone };
        document.getElementById('studentNameDisplay').textContent = name;
        startQuiz();
    } else {
        alert('Por favor, preencha todos os campos!');
    }
});

// Teacher login
document.getElementById('teacherLogin').addEventListener('click', () => {
    const username = document.getElementById('teacherUsername').value.trim();
    const password = document.getElementById('teacherPassword').value.trim();
    if (username === 'professor' && password === 'teologia2024') {
        state.teacherLoggedIn = true;
        showTeacherDashboard();
    } else {
        alert('Credenciais inválidas! Tente: professor / teologia2024');
    }
});

// Quiz navigation
document.getElementById('nextQuestion').addEventListener('click', goToNextQuestion);
document.getElementById('prevQuestion').addEventListener('click', goToPreviousQuestion);
document.getElementById('backToDashboard').addEventListener('click', showStudentResults);

// Teacher navigation
document.getElementById('manageQuestionsBtn').addEventListener('click', () => {
    showScreen('teacherPanel');
});

document.getElementById('backToDashboardBtn').addEventListener('click', showTeacherDashboard);
document.getElementById('logoutTeacher').addEventListener('click', () => {
    state.teacherLoggedIn = false;
    showScreen('studentLogin');
});

// Question management
document.getElementById('addQuestionBtn').addEventListener('click', () => {
    openQuestionModal();
});

document.getElementById('saveQuestion').addEventListener('click', saveQuestion);
document.getElementById('cancelQuestion').addEventListener('click', closeQuestionModal);
document.getElementById('closeModal').addEventListener('click', closeQuestionModal);

// Tab functionality
document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', () => {
        const tabId = tab.getAttribute('data-tab');
        switchTab(tabId);
    });
});

// Modal close when clicking outside
questionModal.addEventListener('click', (e) => {
    if (e.target === questionModal) {
        closeQuestionModal();
    }
});

// Function to show specific screen
function showScreen(screen) {
    studentLoginScreen.style.display = 'none';
    teacherLoginScreen.style.display = 'none';
    quizScreen.style.display = 'none';
    resultsScreen.style.display = 'none';
    teacherDashboard.style.display = 'none';
    teacherPanel.style.display = 'none';

    switch(screen) {
        case 'studentLogin':
            studentLoginScreen.style.display = 'flex';
            break;
        case 'teacherLogin':
            teacherLoginScreen.style.display = 'flex';
            break;
        case 'quiz':
            quizScreen.style.display = 'block';
            break;
        case 'results':
            resultsScreen.style.display = 'block';
            break;
        case 'teacherDashboard':
            teacherDashboard.style.display = 'block';
            updateTeacherDashboard();
            break;
        case 'teacherPanel':
            teacherPanel.style.display = 'block';
            renderQuestionsList();
            break;
    }
    state.currentScreen = screen;
}

// Function to start the quiz
function startQuiz() {
    if (state.questions.length === 0) {
        alert('Nenhuma pergunta cadastrada. O professor precisa adicionar perguntas primeiro.');
        return;
    }
    state.currentQuestionIndex = 0;
    state.userAnswers = {};
    showScreen('quiz');
    displayQuestion();
    updateProgressBar();
}

// Function to display current question
function displayQuestion() {
    const question = state.questions[state.currentQuestionIndex];
    document.getElementById('questionText').textContent = question.text;
    const optionsContainer = document.getElementById('optionsContainer');
    optionsContainer.innerHTML = '';
    for (const [key, value] of Object.entries(question.options)) {
        const optionElement = document.createElement('div');
        optionElement.className = 'option';
        if (state.userAnswers[state.currentQuestionIndex] === key) {
            optionElement.classList.add('selected');
        }
        optionElement.textContent = `${key}: ${value}`;
        optionElement.addEventListener('click', () => selectOption(key));
        optionsContainer.appendChild(optionElement);
    }
    document.getElementById('prevQuestion').disabled = state.currentQuestionIndex === 0;
    document.getElementById('nextQuestion').textContent = 
        state.currentQuestionIndex === state.questions.length - 1 ? 'Finalizar' : 'Próxima ➡️';
}

// Function to select an option
function selectOption(optionKey) {
    state.userAnswers[state.currentQuestionIndex] = optionKey;
    document.querySelectorAll('.option').forEach(option => {
        option.classList.remove('selected');
    });
    event.target.classList.add('selected');
}

// Function to go to next question
function goToNextQuestion() {
    if (state.currentQuestionIndex < state.questions.length - 1) {
        state.currentQuestionIndex++;
        displayQuestion();
        updateProgressBar();
    } else {
        finishQuiz();
    }
}

// Function to go to previous question
function goToPreviousQuestion() {
    if (state.currentQuestionIndex > 0) {
        state.currentQuestionIndex--;
        displayQuestion();
        updateProgressBar();
    }
}

// Function to update progress bar
function updateProgressBar() {
    const progress = ((state.currentQuestionIndex + 1) / state.questions.length) * 100;
    document.getElementById('quizProgressBar').style.width = `${progress}%`;
}

// Function to finish the quiz
function finishQuiz() {
    let correctAnswers = 0;
    state.questions.forEach((question, index) => {
        if (state.userAnswers[index] === question.correctAnswer) {
            correctAnswers++;
        }
    });
    const score = Math.round((correctAnswers / state.questions.length) * 100);
    document.getElementById('finalScore').textContent = `${score}%`;
    let message = '';
    if (score >= 90) {
        message = 'Excelente! Você demonstrou um conhecimento excepcional da Bíblia.';
    } else if (score >= 70) {
        message = 'Muito bom! Você tem um bom conhecimento das Escrituras.';
    } else if (score >= 50) {
        message = 'Bom trabalho! Continue estudando para melhorar ainda mais.';
    } else {
        message = 'Não desanime! Continue estudando a Palavra de Deus.';
    }
    document.getElementById('resultsMessage').textContent = message;
    showScreen('results');
}

// Function to show student results
function showStudentResults() {
    alert(`Seu resultado foi salvo! O professor terá acesso aos detalhes.`);
    showScreen('studentLogin');
}

// Function to show teacher dashboard
function showTeacherDashboard() {
    showScreen('teacherDashboard');
    updateTeacherDashboard();
}

// Function to update teacher dashboard
function updateTeacherDashboard() {
    document.getElementById('activeStudents').textContent = state.students.length;
    document.getElementById('activeQuizzes').textContent = state.students.filter(s => s.status === 'active').length;
    document.getElementById('totalQuestions').textContent = state.questions.length;
    const completedStudents = state.students.filter(s => s.status === 'completed');
    const avgScore = completedStudents.length > 0 
        ? Math.round(completedStudents.reduce((sum, student) => sum + student.score, 0) / completedStudents.length)
        : 0;
    document.getElementById('averageScore').textContent = `${avgScore}%`;

    const activityContainer = document.getElementById('liveActivity');
    activityContainer.innerHTML = '';
    // Simulate students (para demonstração)
    const mockStudents = [
        { name: "João Silva", progress: 75, status: "active" },
        { name: "Maria Oliveira", progress: 100, score: 80, status: "completed", completionTime: "14:30" }
    ];
    mockStudents.forEach(student => {
        const activityItem = document.createElement('div');
        activityItem.className = 'activity-item';
        const avatar = document.createElement('div');
        avatar.className = 'activity-avatar';
        avatar.textContent = student.name.charAt(0).toUpperCase();
        const info = document.createElement('div');
        info.className = 'activity-info';
        const name = document.createElement('h4');
        name.textContent = student.name;
        const status = document.createElement('p');
        if (student.status === 'active') {
            status.textContent = `Em andamento (${student.progress}% concluído)`;
            status.style.color = 'var(--secondary)';
        } else {
            status.textContent = `Concluído - Nota: ${student.score}% (${student.completionTime})`;
            status.style.color = 'var(--success)';
        }
        info.appendChild(name);
        info.appendChild(status);
        activityItem.appendChild(avatar);
        activityItem.appendChild(info);
        activityContainer.appendChild(activityItem);
    });

    const rankingList = document.getElementById('rankingList');
    rankingList.innerHTML = '';
    const mockRanking = [
        { name: "Maria Oliveira", score: 80 },
        { name: "João Silva", score: 60 }
    ];
    mockRanking.forEach((student, index) => {
        const rankingItem = document.createElement('li');
        rankingItem.className = 'ranking-item';
        const position = document.createElement('div');
        position.className = 'ranking-position';
        position.textContent = index + 1;
        const info = document.createElement('div');
        info.className = 'ranking-info';
        const name = document.createElement('div');
        name.className = 'ranking-name';
        name.textContent = student.name;
        const score = document.createElement('div');
        score.className = 'ranking-score';
        score.textContent = `Pontuação: ${student.score}%`;
        info.appendChild(name);
        info.appendChild(score);
        rankingItem.appendChild(position);
        rankingItem.appendChild(info);
        rankingList.appendChild(rankingItem);
    });
}

// Function to switch tabs in teacher panel
function switchTab(tabId) {
    document.querySelectorAll('.tab').forEach(tab => tab.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
    document.querySelector(`.tab[data-tab="${tabId}"]`).classList.add('active');
    document.getElementById(`${tabId}Tab`).classList.add('active');
}

// Function to render questions list
function renderQuestionsList() {
    const questionsList = document.getElementById('questionsList');
    questionsList.innerHTML = '';
    if (state.questions.length === 0) {
        questionsList.innerHTML = '<p style="text-align: center; padding: 20px;">Nenhuma pergunta cadastrada ainda.</p>';
        return;
    }
    state.questions.forEach(question => {
        const questionItem = document.createElement('div');
        questionItem.className = 'question-item';
        const questionInfo = document.createElement('div');
        questionInfo.innerHTML = `
            <strong>${question.id}. ${question.text}</strong><br>
            <small>
                A) ${question.options.A} | 
                B) ${question.options.B} | 
                C) ${question.options.C} | 
                D) ${question.options.D}
            </small><br>
            <small style="color: var(--success);">Resposta correta: ${question.correctAnswer}</small>
        `;
        const actions = document.createElement('div');
        actions.className = 'question-actions';
        const editBtn = document.createElement('button');
        editBtn.className = 'action-btn btn-edit';
        editBtn.textContent = 'Editar';
        editBtn.addEventListener('click', () => editQuestion(question.id));
        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'action-btn btn-delete';
        deleteBtn.textContent = 'Excluir';
        deleteBtn.addEventListener('click', () => deleteQuestion(question.id));
        actions.appendChild(editBtn);
        actions.appendChild(deleteBtn);
        questionItem.appendChild(questionInfo);
        questionItem.appendChild(actions);
        questionsList.appendChild(questionItem);
    });
}

// Function to open question modal
function openQuestionModal(questionId = null) {
    state.editingQuestionId = questionId;
    if (questionId) {
        document.getElementById('modalTitle').textContent = 'Editar Pergunta';
        const question = state.questions.find(q => q.id === questionId);
        document.getElementById('modalQuestionText').value = question.text;
        document.getElementById('modalOptionA').value = question.options.A;
        document.getElementById('modalOptionB').value = question.options.B;
        document.getElementById('modalOptionC').value = question.options.C;
        document.getElementById('modalOptionD').value = question.options.D;
        document.getElementById('modalCorrectAnswer').value = question.correctAnswer;
    } else {
        document.getElementById('modalTitle').textContent = 'Adicionar Nova Pergunta';
        document.getElementById('modalQuestionText').value = '';
        document.getElementById('modalOptionA').value = '';
        document.getElementById('modalOptionB').value = '';
        document.getElementById('modalOptionC').value = '';
        document.getElementById('modalOptionD').value = '';
        document.getElementById('modalCorrectAnswer').value = 'A';
    }
    questionModal.style.display = 'flex';
}

// Function to close question modal
function closeQuestionModal() {
    questionModal.style.display = 'none';
    state.editingQuestionId = null;
}

// Function to save a question
function saveQuestion() {
    const text = document.getElementById('modalQuestionText').value.trim();
    const optionA = document.getElementById('modalOptionA').value.trim();
    const optionB = document.getElementById('modalOptionB').value.trim();
    const optionC = document.getElementById('modalOptionC').value.trim();
    const optionD = document.getElementById('modalOptionD').value.trim();
    const correctAnswer = document.getElementById('modalCorrectAnswer').value;
    if (!text || !optionA || !optionB || !optionC || !optionD) {
        alert('Por favor, preencha todos os campos!');
        return;
    }
    if (state.editingQuestionId) {
        const questionIndex = state.questions.findIndex(q => q.id === state.editingQuestionId);
        if (questionIndex !== -1) {
            state.questions[questionIndex] = {
                id: state.editingQuestionId,
                text,
                options: { A: optionA, B: optionB, C: optionC, D: optionD },
                correctAnswer
            };
        }
    } else {
        const newId = state.questions.length > 0 
            ? Math.max(...state.questions.map(q => q.id)) + 1 
            : 1;
        state.questions.push({
            id: newId,
            text,
            options: { A: optionA, B: optionB, C: optionC, D: optionD },
            correctAnswer
        });
    }
    saveQuestionsToStorage();
    renderQuestionsList();
    closeQuestionModal();
    alert('Pergunta salva com sucesso!');
}

// Function to edit a question
function editQuestion(id) {
    openQuestionModal(id);
}

// Function to delete a question
function deleteQuestion(id) {
    if (confirm('Tem certeza que deseja excluir esta pergunta?')) {
        state.questions = state.questions.filter(q => q.id !== id);
        saveQuestionsToStorage();
        renderQuestionsList();
        alert('Pergunta excluída com sucesso!');
    }
}

// Initialize the application
loadQuestionsFromStorage();
showScreen('studentLogin');