// 日语单词学习应用 - 主逻辑

class JapaneseVocabApp {
    constructor() {
        // 当前状态
        this.currentLevel = 'N4';
        this.currentMode = 'quiz'; // 'quiz' 或 'memorize'
        this.currentIndex = 0;
        this.currentWords = [];
        this.currentQuestion = null;

        // 答题状态
        this.correctCount = 0;
        this.totalAnswered = 0;
        this.hasAnswered = false;
        this.selectedAnswer = null;

        // 错题相关
        this.wrongWords = {}; // { wordId: { word, meaning, errorCount, level } }
        this.wrongBook = []; // 错题列表
        this.isReviewMode = false; // 是否在错题复习模式

        // 错题小测相关
        this.reviewWords = []; // 本组错题
        this.reviewIndex = 0;
        this.reviewCorrect = 0;

        // 熟练度相关
        this.masteryLevels = {}; // { wordId: stars (0-3) }

        // 已学习单词相关
        this.learnedWords = {}; // { "N5-1": true, ... }

        // 本组错题记录
        this.groupWrongWords = [];

        // 分组学习计数器（每20个单词一组）
        this.groupCounter = 0;
        this.GROUP_SIZE = 20;
        this.isRewardModalShowing = false; // 标记奖励弹窗是否正在显示

        // DOM 元素
        this.initElements();

        // 初始化
        this.loadData();
        this.init();

        // 绑定事件
        this.bindEvents();
    }

    // 加载本地数据
    loadData() {
        // 从localStorage加载错题记录
        const savedWrongWords = localStorage.getItem('wrongWords');
        if (savedWrongWords) {
            this.wrongWords = JSON.parse(savedWrongWords);
            // 确保旧数据有 correctCount 字段
            Object.values(this.wrongWords).forEach(word => {
                if (word.correctCount === undefined) {
                    word.correctCount = 0;
                }
            });
        }

        // 从localStorage加载熟练度
        const savedMastery = localStorage.getItem('masteryLevels');
        if (savedMastery) {
            this.masteryLevels = JSON.parse(savedMastery);
        }

        // 从localStorage加载已学习单词
        const savedLearned = localStorage.getItem('learnedWords');
        if (savedLearned) {
            this.learnedWords = JSON.parse(savedLearned);
        }
    }

    // 保存数据到localStorage
    saveData() {
        localStorage.setItem('wrongWords', JSON.stringify(this.wrongWords));
        localStorage.setItem('masteryLevels', JSON.stringify(this.masteryLevels));
        localStorage.setItem('learnedWords', JSON.stringify(this.learnedWords));
    }

    // 初始化DOM元素引用
    initElements() {
        // 页面元素
        this.homePage = document.getElementById('homePage');
        this.studyPage = document.getElementById('studyPage');
        this.backBtn = document.getElementById('backBtn');
        this.currentLevelTitle = document.getElementById('currentLevelTitle');

        // 首页元素
        this.levelCards = document.querySelectorAll('.level-card');
        this.wrongBookBtnHome = document.getElementById('wrongBookBtnHome');
        this.wrongCountHome = document.getElementById('wrongCountHome');

        // 统计显示元素
        this.totalWordsEl = document.getElementById('totalWords');
        this.learnedWordsEl = document.getElementById('learnedWords');
        this.remainingWordsEl = document.getElementById('remainingWords');

        // 学习页面元素
        this.modeBtn = document.getElementById('modeBtn');
        this.modeBtnMemorize = document.getElementById('modeBtnMemorize');
        this.wrongBookBtn = document.getElementById('wrongBookBtn');
        this.wrongCount = document.getElementById('wrongCount');

        // 单词显示
        this.masteryStars = document.getElementById('masteryStars');
        this.japaneseWord = document.getElementById('japaneseWord');
        this.readingText = document.getElementById('readingText');
        this.meaningText = document.getElementById('meaningText');
        this.audioBtn = document.getElementById('audioBtn');
        this.audioPlayer = document.getElementById('audioPlayer');

        // 模式区域
        this.quizMode = document.getElementById('quizMode');
        this.memorizeMode = document.getElementById('memorizeMode');

        // 选择题区域
        this.optionsContainer = document.getElementById('optionsContainer');
        this.feedbackArea = document.getElementById('feedbackArea');
        this.feedbackText = document.getElementById('feedbackText');

        // 导航
        this.prevBtn = document.getElementById('prevBtn');
        this.nextBtn = document.getElementById('nextBtn');

        // 进度
        this.progressText = document.getElementById('progressText');
        this.accuracyText = document.getElementById('accuracyText');
        this.progressFill = document.getElementById('progressFill');

        // 错题集弹窗
        this.wrongBookModal = document.getElementById('wrongBookModal');
        this.closeWrongBook = document.getElementById('closeWrongBook');
        this.totalWrongCount = document.getElementById('totalWrongCount');
        this.wrongWordList = document.getElementById('wrongWordList');
        this.reviewWrongWords = document.getElementById('reviewWrongWords');
        this.clearWrongBookBtn = document.getElementById('clearWrongBook');

        // 错题小测弹窗
        this.reviewModal = document.getElementById('reviewModal');
        this.closeReview = document.getElementById('closeReview');
        this.reviewCurrent = document.getElementById('reviewCurrent');
        this.reviewTotal = document.getElementById('reviewTotal');
        this.reviewQuestion = document.getElementById('reviewQuestion');
        this.reviewOptions = document.getElementById('reviewOptions');
        this.reviewFeedback = document.getElementById('reviewFeedback');
        this.reviewFeedbackText = document.getElementById('reviewFeedbackText');
        this.reviewNext = document.getElementById('reviewNext');

        // 完成弹窗
        this.completeModal = document.getElementById('completeModal');
        this.completeStats = document.getElementById('completeStats');
        this.continueToNext = document.getElementById('continueToNext');

        // 奖励弹窗
        this.rewardModal = document.getElementById('rewardModal');
        this.rewardProgress = document.getElementById('rewardProgress');
        this.continueLearning = document.getElementById('continueLearning');
        this.endToday = document.getElementById('endToday');
    }

    // 初始化应用
    init() {
        this.updateWrongCountDisplay();
        this.updateStudyStats();
        this.setDailyBackground();
    }

    // 设置每日背景图片
    setDailyBackground() {
        // 图片列表（20张图片）
        const bgImages = [
            'images/bg1.jpg', 'images/bg2.jpg', 'images/bg3.jpg', 'images/bg4.jpg', 'images/bg5.jpg',
            'images/bg6.jpg', 'images/bg7.jpg', 'images/bg8.jpg', 'images/bg9.jpg', 'images/bg10.jpg',
            'images/bg11.jpg', 'images/bg12.jpg', 'images/bg13.jpg', 'images/bg14.jpg', 'images/bg15.jpg',
            'images/bg16.jpg', 'images/bg17.jpg', 'images/bg18.jpg', 'images/bg19.jpg', 'images/bg20.jpg'
        ];

        // 根据日期计算今天的图片索引
        const today = new Date();
        const dayOfYear = Math.floor((today - new Date(today.getFullYear(), 0, 0)) / (1000 * 60 * 60 * 24));
        const imageIndex = dayOfYear % bgImages.length;

        // 设置背景图片
        const homePage = document.getElementById('homePage');
        if (homePage) {
            homePage.style.setProperty('--bg-image', `url('${bgImages[imageIndex]}')`);
        }
    }

    // 更新错题数量显示
    updateWrongCountDisplay() {
        const count = Object.keys(this.wrongWords).length;
        this.wrongCountHome.textContent = count;
        this.wrongCountHome.dataset.count = count;
        if (this.wrongCount) {
            this.wrongCount.textContent = count;
            this.wrongCount.dataset.count = count;
        }
    }

    // 更新学习统计显示
    updateStudyStats() {
        // 计算总词汇量
        const levels = ['N5', 'N4', 'N3', 'N2', 'N1'];
        let totalWords = 0;
        levels.forEach(level => {
            const words = getWordsByLevel(level);
            totalWords += words.length;
        });

        // 已学习数量
        const learnedCount = Object.keys(this.learnedWords).length;

        // 待学习数量
        const remainingCount = totalWords - learnedCount;

        // 更新显示
        this.totalWordsEl.textContent = totalWords;
        this.learnedWordsEl.textContent = learnedCount;
        this.remainingWordsEl.textContent = remainingCount;
    }

    // 标记单词为已学习
    markWordAsLearned(wordId) {
        if (!this.learnedWords[wordId]) {
            this.learnedWords[wordId] = true;
            this.saveData();
            this.updateStudyStats();
        }
    }

    // 进入学习页面
    enterStudyPage(level) {
        this.currentLevel = level;
        this.groupWrongWords = [];
        this.resetAnswerState();

        // 更新页面显示
        this.homePage.classList.add('hidden');
        this.studyPage.classList.remove('hidden');
        this.currentLevelTitle.textContent = `${level} 学习`;

        // 加载单词
        this.loadWords(level);

        // 先设置为0，然后尝试加载保存的进度
        this.currentIndex = 0;

        // 尝试加载保存的进度（针对当前等级）
        const savedProgress = this.loadProgress();
        if (savedProgress && savedProgress.level === level) {
            // 找到之前保存的单词位置
            const words = this.currentWords;
            let startIndex = savedProgress.index || 0;

            // 确保索引在有效范围内
            if (startIndex >= 0 && startIndex < words.length) {
                this.currentIndex = startIndex;
            }
        }

        // 加载该等级的独立计数器
        this.groupCounter = this.getGroupCounter(level);

        // 如果该等级已经有进度，说明是继续学习，显示当前位置
        // 如果计数器大于0，说明之前学过，更新进度显示
        if (this.groupCounter > 0 || this.currentIndex > 0) {
            console.log(`继续学习 ${level}，从第 ${this.currentIndex + 1} 个单词开始，计数器: ${this.groupCounter}`);
        }

        this.showCurrentWord();
        this.updateNavigation();
        this.updateProgress();

        // 重置模式
        this.currentMode = 'quiz';
        this.updateModeButtons();
    }

    // 返回首页
    goBackHome() {
        this.saveProgress(); // 保存当前进度
        this.studyPage.classList.add('hidden');
        this.homePage.classList.remove('hidden');
    }

    // 加载单词数据（按熟练度排序）
    loadWords(level) {
        this.currentWords = getWordsByLevel(level);

        // 按熟练度排序：错题多的排在前面
        this.currentWords.sort((a, b) => {
            const masteryA = this.masteryLevels[a.id] || 0;
            const masteryB = this.masteryLevels[b.id] || 0;
            return masteryB - masteryA;
        });

        this.resetAnswerState();

        // 如果是选择题模式，生成题目
        if (this.currentMode === 'quiz') {
            this.generateQuestion();
        }
    }

    // 生成选择题题目
    generateQuestion() {
        if (this.currentWords.length === 0) {
            this.currentQuestion = null;
            return;
        }

        const currentWord = this.currentWords[this.currentIndex];
        const allWords = this.currentWords;

        // 随机生成3个选项（1个正确+2个干扰项）
        const correctAnswer = currentWord.meaning;
        const wrongAnswers = this.getRandomWrongAnswers(correctAnswer, allWords, 2);

        // 随机排列选项
        const options = [correctAnswer, ...wrongAnswers].sort(() => Math.random() - 0.5);

        this.currentQuestion = {
            word: currentWord,
            correct: correctAnswer,
            options: options
        };

        // 渲染选项
        this.renderOptions();
    }

    // 获取随机错误答案
    getRandomWrongAnswers(correct, wordList, count) {
        const wrongAnswers = wordList
            .filter(w => w.meaning !== correct)
            .map(w => w.meaning);

        // 随机打乱
        wrongAnswers.sort(() => Math.random() - 0.5);

        // 返回前count个
        return wrongAnswers.slice(0, count);
    }

    // 渲染选项按钮
    renderOptions() {
        if (!this.currentQuestion) return;

        const labels = ['A', 'B', 'C'];
        this.optionsContainer.innerHTML = this.currentQuestion.options.map((option, index) => `
            <button class="option-btn" data-index="${index}" data-answer="${option}">
                <span class="option-label">${labels[index]}</span>
                <span class="option-text">${option}</span>
            </button>
        `).join('');

        // 绑定选项点击事件
        this.optionsContainer.querySelectorAll('.option-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.handleOptionClick(e));
        });
    }

    // 处理选项点击
    handleOptionClick(e) {
        if (this.hasAnswered) return;

        const btn = e.currentTarget;
        const selectedAnswer = btn.dataset.answer;
        this.selectedAnswer = selectedAnswer;
        this.hasAnswered = true;

        // 更新总答题数
        this.totalAnswered++;

        // 判断是否正确
        const isCorrect = selectedAnswer === this.currentQuestion.correct;
        const wordId = this.currentQuestion.word.id;

        console.log('Answer clicked:', selectedAnswer, 'Correct:', this.currentQuestion.correct, 'IsCorrect:', isCorrect, 'WordId:', wordId);

        // 标记为已学习
        this.markWordAsLearned(wordId);

        // 分组计数器+1
        this.groupCounter++;
        this.saveProgress(); // 保存当前进度

        if (isCorrect) {
            this.correctCount++;
            btn.classList.add('correct');
            this.showFeedback(true, '回答正确！');

            // 答对了，熟练度+1（最多3星）
            if (this.masteryLevels[wordId] !== undefined && this.masteryLevels[wordId] > 0) {
                this.masteryLevels[wordId] = Math.max(0, this.masteryLevels[wordId] - 1);
            }

            // 如果这个单词在错题本中，增加正确计数，答对2次后自动移除
            if (this.wrongWords[wordId]) {
                this.incrementWrongBookCorrectCount(wordId);
            }
        } else {
            btn.classList.add('wrong');
            // 显示正确答案
            this.optionsContainer.querySelectorAll('.option-btn').forEach(b => {
                if (b.dataset.answer === this.currentQuestion.correct) {
                    b.classList.add('correct');
                }
            });
            this.showFeedback(false, `正确答案是：${this.currentQuestion.correct}`);

            console.log('Wrong answer! Adding to wrong book...');

            // 答错了，记录错题
            this.addToWrongBook(wordId, this.currentQuestion.word);
            this.updateMasteryStars();

            // 从本组错题中移除（如果之前答错现在答对）
            this.groupWrongWords = this.groupWrongWords.filter(id => id !== wordId);
        }

        // 禁用所有选项
        this.optionsContainer.querySelectorAll('.option-btn').forEach(btn => {
            btn.classList.add('disabled');
        });

        // 更新进度显示
        this.updateProgress();

        // 检查是否到达组末尾
        setTimeout(() => {
            this.checkGroupEnd();
        }, 1500);
    }

    // 添加到错题本
    addToWrongBook(wordId, word) {
        console.log('Adding to wrong book:', wordId, word);

        // 验证数据
        if (!wordId || !word) {
            console.error('Invalid wordId or word object:', wordId, word);
            return;
        }

        // 记录到错题本
        if (!this.wrongWords[wordId]) {
            this.wrongWords[wordId] = {
                id: wordId,
                word: word.word,
                reading: word.reading,
                meaning: word.meaning,
                level: this.currentLevel,
                errorCount: 0,
                correctCount: 0,  // 答对次数，达到2次自动移除
                lastError: Date.now()
            };
        }
        this.wrongWords[wordId].errorCount++;
        this.wrongWords[wordId].lastError = Date.now();

        // 更新熟练度（错误越多星级越高，最多3星）
        const errorCount = this.wrongWords[wordId].errorCount;
        this.masteryLevels[wordId] = Math.min(3, Math.ceil(errorCount / 2));

        // 记录到本组错题
        if (!this.groupWrongWords.includes(wordId)) {
            this.groupWrongWords.push(wordId);
        }

        // 保存数据
        this.saveData();
        this.updateWrongCountDisplay();

        console.log('Wrong words after add:', this.wrongWords);
    }

    // 从错题本移除（答对2次后自动移除）
    removeFromWrongBook(wordId) {
        if (this.wrongWords[wordId]) {
            delete this.wrongWords[wordId];
            this.saveData();
            this.updateWrongCountDisplay();
        }
    }

    // 增加错题本中的正确计数
    incrementWrongBookCorrectCount(wordId) {
        if (this.wrongWords[wordId]) {
            this.wrongWords[wordId].correctCount++;
            this.saveData();

            // 答对2次后自动移除
            if (this.wrongWords[wordId].correctCount >= 2) {
                this.removeFromWrongBook(wordId);
            }
        }
    }

    // 更新熟练度星级显示
    updateMasteryStars() {
        if (this.currentWords.length === 0) {
            this.masteryStars.innerHTML = '';
            return;
        }

        const wordId = this.currentWords[this.currentIndex].id;
        const stars = this.masteryLevels[wordId] || 0;

        let starsHtml = '';
        for (let i = 0; i < 3; i++) {
            starsHtml += `<span class="star ${i < stars ? '' : 'empty'}">★</span>`;
        }
        this.masteryStars.innerHTML = starsHtml;
    }

    // 检查是否到达一组末尾
    checkGroupEnd() {
        // 如果奖励弹窗正在显示，不执行任何操作
        if (this.isRewardModalShowing) return;

        const isLast = this.currentIndex >= this.currentWords.length - 1;

        // 检查是否达到20个单词（显示奖励弹窗）
        if (this.groupCounter >= this.GROUP_SIZE) {
            this.showRewardModal();
            return;
        }

        if (isLast && this.groupWrongWords.length > 0 && !this.isReviewMode) {
            // 本组有错题，显示错题小测
            this.showReviewModal();
        }
    }

    // 显示奖励弹窗
    showRewardModal() {
        this.isRewardModalShowing = true;
        // 更新奖励进度显示
        const learnedCount = Object.keys(this.learnedWords).length;
        this.rewardProgress.textContent = `已学习 ${learnedCount} 个单词`;
        this.rewardModal.classList.remove('hidden');
    }

    // 继续学习（清零计数器）
    handleContinueLearning() {
        this.isRewardModalShowing = false;
        this.groupCounter = 0;
        this.rewardModal.classList.add('hidden');

        // 移动到下一个单词
        if (this.currentIndex < this.currentWords.length - 1) {
            this.nextWord();
        }
    }

    // 今日结束（保存状态）
    handleEndToday() {
        this.isRewardModalShowing = false;
        this.rewardModal.classList.add('hidden');
        this.goBackHome();
    }

    // 保存学习进度（每个等级独立计数）
    saveProgress() {
        // 获取之前保存的各等级计数器
        let allCounters = {};
        const savedCounters = localStorage.getItem('groupCounters');
        if (savedCounters) {
            try {
                allCounters = JSON.parse(savedCounters);
            } catch (e) {}
        }

        // 更新当前等级的计数器
        allCounters[this.currentLevel] = this.groupCounter;

        const progressData = {
            level: this.currentLevel,
            index: this.currentIndex,
            groupCounter: this.groupCounter,
            allCounters: allCounters,
            timestamp: Date.now()
        };
        localStorage.setItem('progressIndex', JSON.stringify(progressData));
        localStorage.setItem('groupCounters', JSON.stringify(allCounters));
    }

    // 加载学习进度
    loadProgress() {
        const savedProgress = localStorage.getItem('progressIndex');
        if (!savedProgress) return null;

        try {
            const progress = JSON.parse(savedProgress);
            return progress;
        } catch (e) {
            return null;
        }
    }

    // 获取特定等级的计数器
    getGroupCounter(level) {
        const savedCounters = localStorage.getItem('groupCounters');
        if (savedCounters) {
            try {
                const allCounters = JSON.parse(savedCounters);
                return allCounters[level] || 0;
            } catch (e) {}
        }
        return 0;
    }

    // 清除学习进度
    clearProgress() {
        localStorage.removeItem('progressIndex');
    }

    // 显示错题小测弹窗
    showReviewModal() {
        this.reviewWords = [...this.groupWrongWords];
        this.reviewIndex = 0;
        this.reviewCorrect = 0;

        // 转换为单词对象
        this.reviewWords = this.reviewWords.map(id => this.wrongWords[id]).filter(Boolean);

        if (this.reviewWords.length === 0) {
            return;
        }

        this.reviewTotal.textContent = this.reviewWords.length;
        this.reviewModal.classList.remove('hidden');
        this.showReviewQuestion();
    }

    // 显示错题小测题目
    showReviewQuestion() {
        if (this.reviewIndex >= this.reviewWords.length) {
            // 小测完成
            this.showCompleteModal();
            return;
        }

        const word = this.reviewWords[this.reviewIndex];
        this.reviewCurrent.textContent = this.reviewIndex + 1;

        // 显示题目
        this.reviewQuestion.innerHTML = `
            <div class="review-word">${word.word}</div>
            <div class="review-reading">${word.reading}</div>
        `;

        // 生成选项
        const allWords = getWordsByLevel(word.level);
        const correctAnswer = word.meaning;
        const wrongAnswers = this.getRandomWrongAnswers(correctAnswer, allWords, 2);
        const options = [correctAnswer, ...wrongAnswers].sort(() => Math.random() - 0.5);

        const labels = ['A', 'B', 'C'];
        this.reviewOptions.innerHTML = options.map((option, index) => `
            <button class="option-btn" data-answer="${option}">
                <span class="option-label">${labels[index]}</span>
                <span class="option-text">${option}</span>
            </button>
        `).join('');

        // 隐藏反馈和按钮
        this.reviewFeedback.classList.add('hidden');
        this.reviewNext.disabled = true;

        // 绑定点击事件
        this.reviewOptions.querySelectorAll('.option-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.handleReviewOptionClick(e, correctAnswer));
        });
    }

    // 处理错题小测选项点击
    handleReviewOptionClick(e, correctAnswer) {
        const btn = e.currentTarget;
        const selectedAnswer = btn.dataset.answer;
        const isCorrect = selectedAnswer === correctAnswer;

        // 获取当前错题的ID
        const currentWord = this.reviewWords[this.reviewIndex];
        const wordId = currentWord ? currentWord.id : null;

        // 禁用所有选项
        this.reviewOptions.querySelectorAll('.option-btn').forEach(b => {
            b.classList.add('disabled');
        });

        if (isCorrect) {
            this.reviewCorrect++;
            btn.classList.add('correct');
            this.reviewFeedback.classList.remove('hidden', 'correct', 'wrong');
            this.reviewFeedback.classList.add('correct');
            this.reviewFeedbackText.textContent = '回答正确！';

            // 如果这个单词在错题本中，增加正确计数，答对2次后自动移除
            if (wordId && this.wrongWords[wordId]) {
                this.incrementWrongBookCorrectCount(wordId);
            }
        } else {
            btn.classList.add('wrong');
            this.reviewOptions.querySelectorAll('.option-btn').forEach(b => {
                if (b.dataset.answer === correctAnswer) {
                    b.classList.add('correct');
                }
            });
            this.reviewFeedback.classList.remove('hidden', 'correct', 'wrong');
            this.reviewFeedback.classList.add('wrong');
            this.reviewFeedbackText.textContent = `正确答案是：${correctAnswer}`;

            // 答错了，重新加入错题本
            if (wordId && this.wrongWords[wordId]) {
                this.wrongWords[wordId].errorCount++;
                this.wrongWords[wordId].lastError = Date.now();
                this.saveData();
                this.updateWrongCountDisplay();
            }
        }

        // 启用下一题按钮
        this.reviewNext.disabled = false;
    }

    // 错题小测下一题
    nextReviewQuestion() {
        this.reviewIndex++;
        this.showReviewQuestion();
    }

    // 显示完成弹窗
    showCompleteModal() {
        this.reviewModal.classList.add('hidden');
        this.completeStats.textContent = `本次复习 ${this.reviewWords.length} 道题，全部答对！`;
        this.completeModal.classList.remove('hidden');
    }

    // 继续下一组
    continueToNextGroup() {
        this.completeModal.classList.add('hidden');
        this.groupWrongWords = [];

        // 切换到下一个等级
        const levels = ['N5', 'N4', 'N3', 'N2', 'N1'];
        const currentIndex = levels.indexOf(this.currentLevel);
        if (currentIndex < levels.length - 1) {
            this.currentLevel = levels[currentIndex + 1];
            this.enterStudyPage(this.currentLevel);
        } else {
            alert('恭喜！你已完成所有等级的学习！');
            this.goBackHome();
        }
    }

    // 显示反馈
    showFeedback(isCorrect, message) {
        this.feedbackArea.classList.remove('hidden', 'correct', 'wrong');
        this.feedbackArea.classList.add(isCorrect ? 'correct' : 'wrong');
        this.feedbackText.textContent = message;
    }

    // 显示当前单词
    showCurrentWord() {
        if (this.currentWords.length === 0) return;

        const word = this.currentWords[this.currentIndex];
        this.japaneseWord.textContent = word.word;
        this.readingText.textContent = word.reading;
        this.meaningText.textContent = word.meaning;

        // 根据模式显示/隐藏中文释义
        if (this.currentMode === 'quiz') {
            this.meaningText.classList.add('hidden');
        } else {
            this.meaningText.classList.remove('hidden');
        }

        // 更新音频按钮的data属性
        this.audioBtn.dataset.audio = word.audio;

        // 更新熟练度显示
        this.updateMasteryStars();
    }

    // 播放音频（使用Web Speech API合成日语语音）
    playAudio() {
        const word = this.currentWords[this.currentIndex];
        if (!word) return;

        // 使用Web Speech API合成日语语音
        if ('speechSynthesis' in window) {
            // 停止当前正在播放的语音
            window.speechSynthesis.cancel();

            const utterance = new SpeechSynthesisUtterance(word.word);
            utterance.lang = 'ja-JP'; // 日语
            utterance.rate = 0.8; // 语速稍慢
            utterance.pitch = 1.0; // 音调

            // 尝试获取日语语音
            const voices = window.speechSynthesis.getVoices();
            const japaneseVoice = voices.find(v => v.lang.includes('ja'));
            if (japaneseVoice) {
                utterance.voice = japaneseVoice;
            }

            utterance.onstart = () => {
                this.audioBtn.classList.add('playing');
            };

            utterance.onend = () => {
                this.audioBtn.classList.remove('playing');
            };

            utterance.onerror = () => {
                this.audioBtn.classList.remove('playing');
            };

            window.speechSynthesis.speak(utterance);
        } else {
            // 浏览器不支持Web Speech API，使用模拟效果
            this.simulateAudioPlay();
        }
    }

    // 模拟音频播放效果
    simulateAudioPlay() {
        this.audioBtn.classList.add('playing');
        setTimeout(() => {
            this.audioBtn.classList.remove('playing');
        }, 1000);
    }

    // 切换模式
    toggleMode() {
        this.currentMode = this.currentMode === 'quiz' ? 'memorize' : 'quiz';
        this.updateModeButtons();
    }

    // 更新模式按钮状态
    updateModeButtons() {
        if (this.currentMode === 'quiz') {
            this.modeBtn.classList.add('active');
            this.modeBtnMemorize.classList.remove('active');
            this.quizMode.classList.remove('hidden');
            this.memorizeMode.classList.add('hidden');
            this.meaningText.classList.add('hidden');
            this.generateQuestion();
            this.accuracyText.classList.remove('hidden');
        } else {
            this.modeBtn.classList.remove('active');
            this.modeBtnMemorize.classList.add('active');
            this.quizMode.classList.add('hidden');
            this.memorizeMode.classList.remove('hidden');
            this.meaningText.classList.remove('hidden');
            this.accuracyText.classList.add('hidden');
            this.hideFeedback();
        }

        this.resetAnswerState();
    }

    // 隐藏反馈
    hideFeedback() {
        this.feedbackArea.classList.add('hidden');
    }

    // 上一题
    prevWord() {
        if (this.currentIndex > 0) {
            this.currentIndex--;
            this.resetAnswerState();
            this.showCurrentWord();

            if (this.currentMode === 'quiz') {
                this.generateQuestion();
                this.hideFeedback();
            }

            this.updateNavigation();
            this.updateProgress();
        }
    }

    // 下一题
    nextWord() {
        if (this.currentIndex < this.currentWords.length - 1) {
            this.currentIndex++;
            this.resetAnswerState();
            this.showCurrentWord();

            if (this.currentMode === 'quiz') {
                this.generateQuestion();
                this.hideFeedback();
            }

            this.updateNavigation();
            this.updateProgress();
        }
    }

    // 重置答题状态
    resetAnswerState() {
        this.hasAnswered = false;
        this.selectedAnswer = null;
    }

    // 更新导航按钮状态
    updateNavigation() {
        const isFirst = this.currentIndex === 0;
        const isLast = this.currentIndex >= this.currentWords.length - 1;

        this.prevBtn.disabled = isFirst;
        this.nextBtn.disabled = isLast;
    }

    // 更新进度显示
    updateProgress() {
        const total = this.currentWords.length;
        const current = this.currentIndex + 1;

        this.progressText.textContent = `当前: ${current}/${total}`;

        // 更新进度条
        const progressPercent = (current / total) * 100;
        this.progressFill.style.width = `${progressPercent}%`;

        // 更新正确率
        if (this.currentMode === 'quiz' && this.totalAnswered > 0) {
            const accuracy = Math.round((this.correctCount / this.totalAnswered) * 100);
            this.accuracyText.textContent = `正确率: ${accuracy}%`;
        }
    }

    // 显示错题集弹窗
    showWrongBook() {
        const wrongList = Object.values(this.wrongWords);

        this.totalWrongCount.textContent = wrongList.length;

        if (wrongList.length === 0) {
            this.wrongWordList.innerHTML = `
                <div class="empty-wrong-list">
                    <div class="empty-icon">📚</div>
                    <p>暂无错题</p>
                    <p>答错的题目会自动加入错题集</p>
                </div>
            `;
        } else {
            this.wrongWordList.innerHTML = wrongList.map(item => {
                const stars = this.masteryLevels[item.id] || 0;
                const starsHtml = Array(3).fill(0).map((_, i) =>
                    `<span class="star ${i < stars ? '' : 'empty'}">★</span>`
                ).join('');

                // 计算还需答对几次（总共需要2次）
                const correctCount = item.correctCount || 0;
                const remainingToRemove = 2 - correctCount;
                const progressPercent = (correctCount / 2) * 100;

                return `
                    <div class="wrong-word-item">
                        <div class="wrong-word-info">
                            <div class="wrong-word-jp">${item.word}</div>
                            <div class="wrong-word-meaning">${item.meaning}</div>
                        </div>
                        <div class="wrong-word-errors">错误${item.errorCount}次</div>
                        <div class="wrong-word-stars">${starsHtml}</div>
                        ${remainingToRemove > 0 ? `
                        <div class="wrong-word-progress">
                            <div class="progress-bar-container">
                                <div class="progress-bar" style="width: ${progressPercent}%"></div>
                            </div>
                            <span class="progress-text">还差${remainingToRemove}次消除</span>
                        </div>
                        ` : ''}
                    </div>
                `;
            }).join('');
        }

        this.wrongBookModal.classList.remove('hidden');
    }

    // 关闭错题集弹窗
    closeWrongBookModal() {
        this.wrongBookModal.classList.add('hidden');
    }

    // 清空错题集
    clearWrongBook() {
        if (confirm('确定要清空所有错题吗？')) {
            this.wrongWords = {};
            this.masteryLevels = {};
            this.saveData();
            this.updateWrongCountDisplay();
            this.showWrongBook(); // 刷新显示
        }
    }

    // 复习错题
    reviewWrongWordsFunc() {
        this.closeWrongBookModal();
        this.reviewWords = Object.values(this.wrongWords);
        this.reviewIndex = 0;
        this.reviewCorrect = 0;

        if (this.reviewWords.length === 0) {
            alert('暂无错题可复习');
            return;
        }

        // 如果不在学习页面，先进入学习页面
        if (this.studyPage.classList.contains('hidden')) {
            // 使用第一个错题的等级
            const firstWrong = this.reviewWords[0];
            this.enterStudyPage(firstWrong.level);
        }

        this.reviewTotal.textContent = this.reviewWords.length;
        this.reviewModal.classList.remove('hidden');
        this.showReviewQuestion();
    }

    // 关闭错题小测弹窗
    closeReviewModal() {
        this.reviewModal.classList.add('hidden');
        // 刷新错题集显示
        this.showWrongBook();
    }

    // 关闭完成弹窗
    closeCompleteModal() {
        this.completeModal.classList.add('hidden');
        // 刷新错题集显示
        this.showWrongBook();
    }

    // 绑定事件
    bindEvents() {
        // 首页等级卡片点击
        this.levelCards.forEach(card => {
            card.addEventListener('click', () => {
                const level = card.dataset.level;
                this.enterStudyPage(level);
            });
        });

        // 返回按钮
        this.backBtn.addEventListener('click', () => {
            this.goBackHome();
        });

        // 模式切换
        this.modeBtn.addEventListener('click', () => {
            if (this.currentMode !== 'quiz') {
                this.toggleMode();
            }
        });

        this.modeBtnMemorize.addEventListener('click', () => {
            if (this.currentMode !== 'memorize') {
                this.toggleMode();
            }
        });

        // 错题集按钮（首页）
        this.wrongBookBtnHome.addEventListener('click', () => {
            this.showWrongBook();
        });

        // 错题集按钮（学习页）
        if (this.wrongBookBtn) {
            this.wrongBookBtn.addEventListener('click', () => {
                this.showWrongBook();
            });
        }

        // 关闭错题集
        this.closeWrongBook.addEventListener('click', () => {
            this.closeWrongBookModal();
        });

        // 复习错题
        this.reviewWrongWords.addEventListener('click', () => {
            this.reviewWrongWordsFunc();
        });

        // 清空错题集
        this.clearWrongBookBtn.addEventListener('click', () => {
            this.clearWrongBook();
        });

        // 关闭错题小测
        this.closeReview.addEventListener('click', () => {
            this.closeReviewModal();
        });

        // 错题小测下一题
        this.reviewNext.addEventListener('click', () => {
            this.nextReviewQuestion();
        });

        // 继续下一组
        this.continueToNext.addEventListener('click', () => {
            this.continueToNextGroup();
        });

        // 奖励弹窗按钮
        this.continueLearning.addEventListener('click', () => {
            this.handleContinueLearning();
        });

        this.endToday.addEventListener('click', () => {
            this.handleEndToday();
        });

        // 音频播放
        this.audioBtn.addEventListener('click', () => {
            this.playAudio();
        });

        // 导航按钮
        this.prevBtn.addEventListener('click', () => {
            this.prevWord();
        });

        this.nextBtn.addEventListener('click', () => {
            this.nextWord();
        });
    }
}

// 页面加载完成后初始化应用
document.addEventListener('DOMContentLoaded', () => {
    window.app = new JapaneseVocabApp();
});
