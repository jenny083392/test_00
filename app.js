/**
 * ==========================================
 * 현실 체크 일기 — 애플리케이션 로직 (app.js)
 * 기능: 화면 전환, 예시 셔플 및 주입, 스크롤 연동형 순차 렌더링,
 *       전문 상담가의 인지 분석, 맞춤형 가이드 팁, 대화형 추가 상담
 * ==========================================
 */

document.addEventListener('DOMContentLoaded', () => {
    // --- 1. DOM 요소 선택 ---
    
    // 화면(Screen) 요소
    const startScreen = document.getElementById('start-screen');
    const writeScreen = document.getElementById('write-screen');
    const resultScreen = document.getElementById('result-screen');
    
    // 버튼 요소
    const btnGoToWrite = document.getElementById('btn-go-to-write');
    const btnBackToStart = document.getElementById('btn-back-to-start');
    const btnAnalyze = document.getElementById('btn-analyze');
    const btnGoToWriteAgain = document.getElementById('btn-go-to-write-again');
    const btnShareGuide = document.getElementById('btn-share-guide');
    const headerLogo = document.getElementById('header-logo');
    const btnShuffleExamples = document.getElementById('btn-shuffle-examples');
    const btnSubmitFollowUp = document.getElementById('btn-submit-follow-up');
    
    // 입력 및 출력 요소
    const diaryInput = document.getElementById('diary-input');
    const charCount = document.getElementById('char-count');
    const originalTextDisplay = document.getElementById('original-text-display');
    const exampleItemsContainer = document.getElementById('example-items-container');
    const followUpInput = document.getElementById('follow-up-input');
    
    // 채팅방 요소
    const chatMessagesContainer = document.getElementById('chat-messages-container');
    const chatMessages = document.getElementById('chat-messages');
    const chatTypingIndicator = document.getElementById('chat-typing-indicator');
    const chatSuggestions = document.getElementById('chat-suggestions');
    
    // 결과 카드 요소
    const resultFact = document.getElementById('result-fact');
    const resultInterpretation = document.getElementById('result-interpretation');
    const resultCheck = document.getElementById('result-check');
    
    // 가이드 및 추가 컨텐츠 요소
    const guideModal = document.getElementById('guide-modal');
    const guideTitle = document.getElementById('guide-title');
    const guideList = document.getElementById('guide-list');
    
    // 현재 분석 상태를 임시 보관하는 상태 객체 (추가 질문 답변 시 인용용)
    let currentAnalysis = {
        subject: "상대방",
        causePart: "",
        reactionPart: "",
        feeling: "속상하고 불안한 마음"
    };

    // 마인드 디렉터와의 멀티턴 대화 진행 상태
    let chatTurn = 0;

    // --- 2. 10가지 현실주의 일기 예시 풀 (Pool) ---
    const examplePool = [
        "오늘 회의에서 사람들이 내 말을 무시한 것 같아서 기분이 나빴다.",
        "친구가 내 메시지를 읽고도 몇 시간 동안 답장을 안 해서 화가 난다.",
        "부장님이 내 기획안을 보시더니 한숨을 크게 쉬셔서 내가 일을 너무 못하나 자책감이 든다.",
        "길에서 회사 동료를 마주쳐 인사했는데 받아주는 표정이 차가워서 내가 뭘 잘못했나 불안하다.",
        "이번 전공 시험 성적이 엉망으로 나와서 내 진로도 끝났고 나는 역시 바보인가 싶어 우울하다.",
        "동생이 요즘 나한테 말끝마다 짜증 섞인 말투로 대답해서 내가 동생에게 큰 잘못을 했나 눈치 보인다.",
        "팀 프로젝트 발표에서 긴장해서 말을 더듬는 실수를 했는데 팀원들에게 민폐를 끼친 것 같아 괴롭다.",
        "주말 약속을 조심스럽게 물어봤는데 친구가 바쁘다며 거절해서 나를 멀리하려는 건가 서운하다.",
        "인스타그램에 올린 사진에 친한 친구들이 좋아요를 누르지 않아서 나를 소외시키는 건가 소외감이 든다.",
        "회사 면접에서 면접관들의 표정이 내내 굳어 있었는데 나는 역시 취업을 못 할 인생인가 낙담하게 된다."
    ];

    // --- 3. 예시 문장 동적 셔플 및 렌더링 함수 ---
    
    /**
     * 예시 풀에서 중복되지 않는 2개의 예시를 임의 추출하여 화면에 버튼으로 렌더링합니다.
     */
    function shuffleAndRenderExamples() {
        const shuffled = [...examplePool].sort(() => 0.5 - Math.random());
        const selected = shuffled.slice(0, 2);

        exampleItemsContainer.innerHTML = ''; // 초기화
        
        selected.forEach((exampleText, index) => {
            const btn = document.createElement('button');
            btn.className = 'example-item-btn';
            btn.type = 'button';
            btn.id = `example-preset-${index + 1}`;
            btn.textContent = `“${exampleText}”`;
            
            // 클릭 시 작성 텍스트 영역에 자동 주입
            btn.addEventListener('click', () => {
                diaryInput.value = exampleText;
                charCount.textContent = exampleText.length;
                diaryInput.focus();
            });
            
            exampleItemsContainer.appendChild(btn);
        });
    }

    // --- 4. 화면 전환 함수 ---
    
    /**
     * 지정한 화면만 활성화하고 나머지는 숨김 처리합니다.
     * @param {string} screenId - 활성화할 화면의 ID ('start-screen' | 'write-screen' | 'result-screen')
     */
    function showScreen(screenId) {
        startScreen.classList.remove('active');
        writeScreen.classList.remove('active');
        resultScreen.classList.remove('active');
        
        if (screenId === 'start-screen') {
            startScreen.classList.add('active');
        } else if (screenId === 'write-screen') {
            writeScreen.classList.add('active');
            shuffleAndRenderExamples(); // 작성창 진입할 때마다 자동으로 예시가 바뀜
            diaryInput.focus();
        } else if (screenId === 'result-screen') {
            resultScreen.classList.add('active');
            window.scrollTo({ top: 0, behavior: 'smooth' }); // 상단으로 스크롤 이동
        }
    }

    // --- 5. 이벤트 리스너 등록 ---

    btnGoToWrite.addEventListener('click', () => showScreen('write-screen'));
    btnBackToStart.addEventListener('click', () => {
        if (confirm('작성 중인 내용이 사라집니다. 처음으로 돌아가시겠습니까?')) {
            resetInput();
            showScreen('start-screen');
        }
    });
    btnGoToWriteAgain.addEventListener('click', () => {
        resetInput();
        showScreen('write-screen');
    });
    headerLogo.addEventListener('click', () => {
        if (diaryInput.value.trim() !== '') {
            if (confirm('작성 중인 내용이 있습니다. 메인 화면으로 이동하시겠습니까?')) {
                resetInput();
                showScreen('start-screen');
            }
        } else {
            showScreen('start-screen');
        }
    });

    // 가이드 버튼 수동 셔플
    btnShuffleExamples.addEventListener('click', () => {
        shuffleAndRenderExamples();
    });

    // 가이드 패널 토글
    btnShareGuide.addEventListener('click', () => {
        guideModal.classList.toggle('hidden');
        if (!guideModal.classList.contains('hidden')) {
            guideModal.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
    });

    // 글자 수 실시간 계산
    diaryInput.addEventListener('input', () => {
        const length = diaryInput.value.length;
        charCount.textContent = length;
        
        if (length > 2000) {
            diaryInput.value = diaryInput.value.substring(0, 2000);
            charCount.textContent = 2000;
        }
    });

    // 분석 실행 버튼 클릭
    btnAnalyze.addEventListener('click', () => {
        const text = diaryInput.value.trim();
        if (!text) {
            alert('일기 내용을 입력해 주세요. 감정이나 상황을 편하게 적으시면 됩니다.');
            diaryInput.focus();
            return;
        }

        performRealityCheck(text);
        showScreen('result-screen');
    });

    // 채팅 전송 버튼 클릭
    btnSubmitFollowUp.addEventListener('click', () => {
        sendChatMessage();
    });

    // 채팅 입력창 엔터 키 이벤트 (Shift+Enter는 줄바꿈, Enter는 전송)
    followUpInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault(); // 기본 개행 동작 방지
            sendChatMessage();
        }
    });

    // 입력창 높이 자동 조절
    followUpInput.addEventListener('input', () => {
        followUpInput.style.height = 'auto';
        followUpInput.style.height = (followUpInput.scrollHeight) + 'px';
    });

    // 데이터 초기화
    function resetInput() {
        diaryInput.value = '';
        charCount.textContent = '0';
        guideModal.classList.add('hidden');
        followUpInput.value = '';
        followUpInput.style.height = '36px'; // 초기 높이로 리셋
        
        // 채팅방 리셋
        chatMessages.innerHTML = '';
        chatSuggestions.innerHTML = '';
        chatSuggestions.classList.add('hidden');
        chatTypingIndicator.classList.add('hidden');
        chatTurn = 0;
        
        btnSubmitFollowUp.disabled = false;
        btnSubmitFollowUp.style.opacity = '1';
    }

    // --- 6. 현실 체크 렌더러 및 스크롤 연동 엔진 ---

    /**
     * 텍스트를 줄 바꿈 단위로 분할하여 지정된 엘리먼트에 순차적으로 페이드인 애니메이션을 적용합니다.
     * @param {HTMLElement} element - 텍스트가 삽입될 컨테이너 엘리먼트
     * @param {string} text - 출력할 전체 텍스트
     * @param {number} startDelay - 애니메이션이 시작될 대기 시간(ms)
     * @returns {number} - 모든 라인의 애니메이션이 끝난 후의 총 누적 지연 시간(ms)
     */
    function renderTextLineByLine(element, text, startDelay = 0) {
        element.innerHTML = ''; // 기존 콘텐츠 초기화
        const lines = text.split('\n');
        const lineElements = [];

        lines.forEach((lineText) => {
            const div = document.createElement('div');
            div.className = 'fade-in-line';

            if (lineText.trim() === '') {
                div.innerHTML = '&nbsp;';
                div.style.margin = '6px 0';
            } else {
                if (lineText.startsWith('👉') || lineText.startsWith('【') || lineText.startsWith('💡') || lineText.startsWith('[') || lineText.startsWith('•')) {
                    div.classList.add('emphasis-line');
                }
                // Escape HTML and support markdown ** bolding
                let formattedText = lineText
                    .replace(/&/g, "&amp;")
                    .replace(/</g, "&lt;")
                    .replace(/>/g, "&gt;")
                    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
                div.innerHTML = formattedText;
            }

            element.appendChild(div);
            lineElements.push(div);
        });

        let currentDelay = startDelay;
        lineElements.forEach((el) => {
            setTimeout(() => {
                el.classList.add('visible');
            }, currentDelay);
            currentDelay += 180; // 한 줄당 180ms 간격으로 순차 등장
        });

        return currentDelay;
    }

    /**
     * 입력 텍스트를 분석하여 사실, 해석, 확인해볼 부분을 구분하고 화면에 렌더링합니다.
     * 스크롤을 내릴 때 화면에 등장하는 순간 순차 애니메이션이 트리거됩니다.
     */
        function performRealityCheck(text) {
        originalTextDisplay.textContent = text;

        const analysis = analyzeText(text);

        // 3. 요약 카드 컨테이너 준비 및 플레이스홀더 주입
        const summaryCard = document.querySelector('.result-summary-card');
        const summaryContent = document.getElementById('reality-check-summary-text');
        
        summaryContent.innerHTML = '<div class="fade-in-line visible" style="opacity: 0.45; font-style: italic; font-size: 0.9rem; text-align: center; padding: 8px 0;">🔍 생각을 요약하여 현실 체크 분석을 작성하는 중입니다...</div>';
        summaryCard.classList.remove('animated');

        // 5. 동적 가이드 리스트 주입 (작성한 일기 팩트에 맞춤화됨)
        guideTitle.textContent = `💡 ${currentAnalysis.subject}과의 상황을 다스리는 맞춤형 생각 가이드`;
        guideList.innerHTML = analysis.guideHTML;

        // 6. IntersectionObserver를 이용한 스크롤 연동 트리거
        const observerOptions = {
            root: null,
            threshold: 0.15
        };

        const cardObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    if (summaryCard.classList.contains('animated')) return;
                    summaryCard.classList.add('animated');

                    setTimeout(() => {
                        renderTextLineByLine(summaryContent, analysis.summaryText, 0);
                    }, 150);

                    observer.unobserve(summaryCard);
                }
            });
        }, observerOptions);

        cardObserver.observe(summaryCard);

        // 결과 처방 분석이 시작되면 마인드 디렉터와의 대화방을 초기화하고 첫 인사를 시작합니다.
        setTimeout(() => {
            startFactyChat();
        }, 800);
    }




    // --- 7. 전문 생각 상담사 '팩티'와의 멀티턴 대화형 엔진 ---

    /**
     * 팩티와의 대화를 새로 시작하고 첫 번째 환영 메시지를 전송합니다.
     */
    function startFactyChat() {
        chatMessages.innerHTML = '';
        chatSuggestions.innerHTML = '';
        chatSuggestions.classList.add('hidden');
        chatTurn = 1;
        
        btnSubmitFollowUp.disabled = true;
        chatTypingIndicator.classList.remove('hidden');
        scrollToChatBottom();

        // 1.2초 후 첫 인사말 전송
        setTimeout(() => {
            chatTypingIndicator.classList.add('hidden');
            const welcomeMsg = `안녕하세요! 저는 당신의 생각을 조율하고 마음을 리디렉션해 주는 **마인드 디렉터 (Mind Director)**입니다. 🌸
오늘 적어주신 일기 분석 결과를 함께 보며, 머릿속을 괴롭히는 인지적 왜곡을 하나씩 짚어보고 차분하게 정리해 나가는 시간을 가져보려 해요.

분석 결과에서 혹시 내 마음을 가장 강하게 자극하거나, '이건 내 진짜 생각이 아닐 수도 있겠다' 하고 유난히 눈길이 가는 부분이 있으셨나요?
그 부분을 보며 어떤 느낌이 드셨는지 편하게 저에게 들려주세요.`;
            appendChatBubble('facty', welcomeMsg);
            
            // 2단계 대화를 위한 추천 칩 생성
            renderSuggestions(getSuggestionsForTurn(2, ''));
            btnSubmitFollowUp.disabled = false;
        }, 1200);
    }

    /**
     * 사용자가 입력한 메시지를 전송하고 마인드 디렉터의 답변을 대기하는 흐름을 제어합니다.
     */
    function sendChatMessage() {
        const text = followUpInput.value.trim();
        if (!text) return;

        // 1. 사용자 메시지 말풍선 추가 및 입력창 초기화
        appendChatBubble('user', text);
        followUpInput.value = '';
        followUpInput.style.height = '36px';

        // 2. 대화 턴 진행 및 UI 비활성화
        chatTurn++;
        btnSubmitFollowUp.disabled = true;
        chatTypingIndicator.classList.remove('hidden');
        chatSuggestions.classList.add('hidden');
        scrollToChatBottom();

        // 3. 1.2초 후 마인드 디렉터 답변 생성 및 렌더링
        setTimeout(() => {
            chatTypingIndicator.classList.add('hidden');
            const response = generateFactyResponse(text);
            appendChatBubble('facty', response);

            // 다음 턴에 맞는 질문 추천 칩 생성
            const suggestions = getSuggestionsForTurn(chatTurn, text);
            renderSuggestions(suggestions);
            
            btnSubmitFollowUp.disabled = false;
        }, 1200);
    }

    /**
     * 사용자의 입력 메시지와 현재 대화 단계에 맞는 답변을 생성합니다.
     */
    function generateFactyResponse(userText) {
        const sub = currentAnalysis.subject;
        const feel = currentAnalysis.feeling;

        // 1. 2단계 대화: 감정 수용 및 생각 깊게 파고들기 (상황 탐색)
        if (chatTurn === 2) {
            if (userText.includes("자책") || userText.includes("습관") || userText.includes("고치") || userText.includes("내 탓") || userText.includes("나쁜")) {
                return `많이 자책하며 마음 아파하셨군요. 팩트 처방을 보면서도 '내가 더 잘했어야 했는데' 하는 생각이 마음의 문을 두드렸을 것 같아요.
사실 많은 분들이 속상한 일이 생기면 '나의 부족함 때문'으로 돌려서 상황을 통제하려는 버릇(개인화 오류)이 있답니다.

혹시 일상에서도 어떤 실수가 생겼을 때 '나는 늘 완벽하고 흠이 없어야 해' 혹은 '남들에게 실망을 안겨주면 절대 안 돼'라는 엄격한 기준을 자신에게 들이대고 계시진 않나요?
그런 무거운 기준이 처음 내 마음속에 자리 잡게 되었던 기억이 있다면 조심스레 들려주실 수 있나요?`;
            }
            if (userText.includes("겁") || userText.includes("대화") || userText.includes("상대방") || userText.includes("무서") || userText.includes("오해")) {
                return `그 마음 정말 100% 이해해요. 상대방이 내 다가섬에 어떻게 반응할지 전혀 모르는 상태이니, 먼저 말을 건넨다는 것은 엄청난 용기가 필요한 일이니까요.
이때 우리 머릿속 불안 필터는 '상대가 나를 무시하거나 화를 내는 최악의 상황'을 생생한 영화처럼 미리 보여주곤 한답니다.

혹시 [${sub}]이(가) 정말로 최악의 반응을 보일 것이라는 100% 확실한 물리적 증거가 있나요? 
만약 우리가 예상한 것보다 대화가 훨씬 싱겁고, 평온하게 풀린다면 그건 어떤 모습일지 한 번 상상해 볼 수 있을까요?`;
            }
            // 기본 반응
            return `보내주신 이야기를 가만히 읽어보니 제 마음도 뭉클하고 찡해지네요. 적어주신 고민 속에는 본인의 상황을 더 나은 방향으로 다스리고 싶어 하는 따뜻한 의지가 엿보여요.
혹시 최근 들어 이번 [${sub}]과의 일 외에도, 나를 비슷하게 지치고 억울하게 만들었던 또 다른 상황이 있었나요?
몸과 마음의 에너지 (체력)가 많이 고갈되었을 때, 뇌는 방어적으로 더 어둡고 왜곡된 필터(해석)를 강하게 끼우게 되거든요. 요즘 전반적인 삶의 스트레스나 피로도는 어떠신지 궁금해요.`;
        }

        // 2. 3단계 대화: 인지 행동 치료적 대안 찾기 (생각 전환)
        if (chatTurn === 3) {
            if (userText.includes("완벽") || userText.includes("실망") || userText.includes("강박") || userText.includes("자신") || userText.includes("기준") || userText.includes("가혹")) {
                return `스스로에게 참 든든하고 완벽한 사람이 되어주기 위해 그동안 정말 많이 애쓰셨군요. 상처받지 않고, 실망을 주지 않기 위해 혼자 짊어지셨을 마음의 짐이 참 무거웠을 것 같아요.
여기서 마인드 디렉터가 아주 다정한 **'생각 거울 훈련'**을 하나 소개해 드릴게요.

만약 당신이 세상에서 가장 아끼고 사랑하는 친구가 오늘 당신과 똑같은 실수를 저지르고 똑같이 괴로워하고 있다면, 그 친구에게 어떤 말을 건네주실 건가요?
"너 한심해"라고 하실 건가요, 아니면 "괜찮아, 그럴 수 있어. 넌 여전히 소중해"라고 따뜻하게 안아주실 건가요?
오늘 밤에는 그 단짝 친구에게 건넸을 다정한 위로의 문장을, 가만히 눈을 감고 스스로에게 소리 내어 선물해 주는 연습을 해보았으면 해요. 이 훈련에 대해 어떻게 느껴지시나요?`;
            }
            if (userText.includes("걱정") || userText.includes("용기") || userText.includes("짧게") || userText.includes("반응") || userText.includes("보내") || userText.includes("지켜")) {
                return `맞아요, 여전히 마음이 두근거리고 걱정되는 것은 너무나 당연한 감정의 날씨예요.
이때는 꼭 거창하게 마주 앉아 무거운 대화를 나눌 필요가 전혀 없답니다. 내 오해의 무게를 덜어내기 위한 아주 가볍고 캐주얼한 팩트 체크 톡 하나로 충분해요.

예를 들어 "[${sub}]님, 오늘 피곤해 보이시던데 따뜻한 음료 한 잔 드시며 힘내세요!" 또는 "아까 회의 때 여쭤보고 싶었던 게 있었는데 짧게 톡으로 여쭤봐도 될까요?"처럼 아주 담백한 단 한 문장만 띄워보는 것이죠.
만약 상대가 평범하게 답장을 준다면, 내 머릿속을 맴돌던 불안의 백분율이 100%에서 몇 % 정도로 뚝 떨어질 것 같으신가요?`;
            }
            // 기본 반응
            return `피로가 겹치고 마음에 여유가 없는 상태에서 이런 일들을 마주하셨으니, 불안이라는 안개가 평소보다 훨씬 짙게 끼는 것이 너무나 당연합니다. 지금은 이성적으로 모든 문제를 해결하려고 머리를 쓰기보다는, 내 지친 마음에 적극적인 휴식을 안겨주어야 할 타이밍이에요.
오늘 당장 스스로에게 선물할 수 있는 가장 손쉽고 아늑한 행동을 하나 골라보는 건 어떨까요?

1. **'따뜻한 차 한 잔을 우리고, 5분 동안 폰을 멀리 치워둔 채 마시기'**
2. **'창문을 활짝 열어 시원한 바람을 쐬며 심호흡 크게 3번 하기'**
3. **'내가 좋아하는 촉감의 이불 속으로 쏙 들어가 온몸의 긴장 풀기'**

이 중에서 지금 당장 나를 위해 해주고 싶은 다정한 돌봄은 무엇인가요?`;
        }

        // 3. 4단계 대화: 종합 요약 및 마음 다지기 (따뜻한 마무리)
        if (chatTurn === 4) {
            return `저와 채팅을 통해 마음 깊숙한 곳의 조각들을 솔직하게 나누어 주셔서 진심으로 고마워요. 🌸
오늘 우리는 머릿속에서 눈덩이처럼 마구 커지던 불안과 자책(해석)을 내려놓고, 3인칭 카메라 렌즈에 비칠 법한 차분한 알맹이(사실)를 골라내는 여정을 함께했어요.

꼭 기억해 주세요. 
당신이 느끼는 슬픔과 불안, 서운함은 절대로 잘못된 것이 아닙니다. 하지만 그렇다고 해서 **'내 머릿속 불안이 속삭이는 나쁜 결말이 100% 진실인 것도 아니랍니다.'**
마음의 날씨가 다시 흐려질 때면, 언제든 저 마인드 디렉터를 찾아와서 생각을 한 발짝 떼어놓고 걸러내 보아요. 항상 이 자리에서 당신의 맑고 단단한 마음을 지키기 위해 기다리고 있을게요.

오늘 나눈 대화가 오늘 밤 당신의 베개맡에 잔잔한 평화가 되어 흐르기를 바랄게요. 다정하고 단단한 밤 보내세요. ✨`;
        }

        // 4. 5단계 이후: 작별 인사 및 격려
        return `언제나 온 마음으로 당신을 응원하고 있어요! 🌸 오늘 나눈 스스로에 대한 약속과 따뜻한 사실 처방을 소중히 주머니에 넣고, 오늘은 편안하게 푹 쉬어주세요. 언제든 마음이 무거울 때 편히 노크해 주세요!`;
    }

        /**
     * 무작위로 배열에서 지정된 개수만큼 임의의 원소를 추출하는 헬퍼 함수입니다.
     */
    function getRandomSubset(array, size = 3) {
        return [...array].sort(() => 0.5 - Math.random()).slice(0, size);
    }

    /**
     * 대화의 단계(Turn)와 이전 대화 문맥에 맞게, 사용자가 편하게 응답할 수 있는
     * 3가지 동적 추천 질문 칩을 임의로 셔플하여 반환합니다.
     */
        /**
     * 무작위로 배열에서 지정된 개수만큼 임의의 원소를 추출하는 헬퍼 함수입니다.
     */
    function getRandomSubset(array, size = 3) {
        return [...array].sort(() => 0.5 - Math.random()).slice(0, size);
    }

    /**
     * 대화의 단계(Turn)와 이전 대화 문맥에 맞게, 사용자가 편하게 응답할 수 있는
     * 3가지 동적 추천 질문 칩을 임의로 셔플하여 반환합니다.
     */
    function getSuggestionsForTurn(turn, prevUserText) {
        if (turn === 2) {
            const pool = [
                "스스로에게 너무 가혹한 기준을 들이댔던 것 같아요.",
                "상대가 차갑게 대할까 봐 그게 가장 두려워요.",
                "요즘 너무 피곤해서 생각도 더 부정적으로 흐르나 봐요.",
                "제 해석이 사실이 아닐 수도 있다는 생각이 드네요.",
                "상황을 너무 심각하게 받아들였던 것 같습니다.",
                "그냥 마음이 너무 답답해서 위로를 받고 싶었어요.",
                "제 생각이 왜곡된 것 같다는 걸 이제야 알겠어요."
            ];
            return getRandomSubset(pool, 3);
        }
        if (turn === 3) {
            if (prevUserText.includes("기준") || prevUserText.includes("가혹") || prevUserText.includes("자책") || prevUserText.includes("완벽") || prevUserText.includes("강박")) {
                const pool = [
                    "스스로를 좀 더 너그럽게 안아주는 연습을 해볼게요.",
                    "말은 쉽지만 나 자신에게 다정해지기가 참 쑥스럽네요.",
                    "친구의 시선으로 바라보니 제 상황이 훨씬 가벼워 보여요.",
                    "저 자신에게 너무 엄격한 부모님 같았다는 생각이 들어요.",
                    "실수해도 괜찮다는 말을 매일 스스로에게 해주고 싶네요.",
                    "완벽해야 한다는 부담감이 저를 갉아먹고 있었던 것 같아요."
                ];
                return getRandomSubset(pool, 3);
            }
            if (prevUserText.includes("두려") || prevUserText.includes("상대") || prevUserText.includes("겁") || prevUserText.includes("걱정") || prevUserText.includes("무서")) {
                const pool = [
                    "한 40% 정도로 뚝 떨어질 것 같아요.",
                    "용기를 내서 아주 가벼운 안부 톡을 하나 보내볼래요.",
                    "아직은 긴장되니, 팩트만 가슴에 담고 며칠 더 지켜볼게요.",
                    "생각보다 상대방도 별생각이 없었을 수 있겠네요.",
                    "미움받을 용기가 조금 필요하다는 생각이 듭니다.",
                    "혼자 끙끙 앓는 대신 가볍게 팩트를 확인해 보는 게 좋겠어요."
                ];
                return getRandomSubset(pool, 3);
            }
            const pool = [
                "오늘 밤엔 정말 차 한 잔 마시며 폰을 꺼두고 싶네요.",
                "창문을 열고 시원한 공기를 가슴 깊이 들이마셔 볼게요.",
                "편안한 침대에 누워 나 자신에게 고생했다고 말해줄래요.",
                "숨이 가빴던 하루인데, 크게 세 번 들이마셔 보려 해요.",
                "오늘은 골치 아픈 고민은 접어두고 일찍 자고 싶습니다.",
                "가벼운 산책을 하면서 굳어 있던 몸을 깨워보겠습니다."
            ];
            return getRandomSubset(pool, 3);
        }
        if (turn === 4) {
            const pool = [
                "마인드 디렉터님, 진심 어린 대화 나눠줘서 정말 고마워요!",
                "생각과 감정을 정리하는 데 너무 큰 힘이 되었어요.",
                "언제든 마음이 꼬일 때 다시 찾아올게요!",
                "제 감정에 휘말리지 않고 사실을 보는 법을 배웠어요.",
                "머릿속 소설을 끝내고 오늘 밤은 편안히 잘 수 있겠어요.",
                "제 마음에 따뜻한 평화가 깃드는 기분입니다."
            ];
            return getRandomSubset(pool, 3);
        }
        return []; // 5턴 이후는 추천 질문 없음
    }

    function appendChatBubble(sender, text) {
        const bubbleContainer = document.createElement('div');
        bubbleContainer.className = `chat-bubble-container ${sender}-container`;

        // 팩티인 경우 아바타 추가
        if (sender === 'facty') {
            const avatar = document.createElement('div');
            avatar.className = 'chat-avatar';
            avatar.textContent = '🌸';
            bubbleContainer.appendChild(avatar);
        }

        const bubble = document.createElement('div');
        bubble.className = 'chat-bubble';
        
        // **텍스트** 형태의 마크다운 굵기 강조를 <strong> 태그로 변환하여 출력
        let formattedText = text
            .replace(/&/g, "&amp;")
            .replace(/&lt;/g, "<") // 원문 보존을 위해 HTML 태그 허용 처리 분리
            .replace(/&gt;/g, ">")
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
            
        // 줄바꿈 반영
        bubble.innerHTML = formattedText;
        bubbleContainer.appendChild(bubble);
        
        chatMessages.appendChild(bubbleContainer);
        scrollToChatBottom();
    }

    /**
     * 제공된 질문 텍스트 배열을 추천 칩 버튼으로 렌더링하여 화면에 노출합니다.
     * @param {string[]} suggestions - 질문 목록
     */
    function renderSuggestions(suggestions) {
        chatSuggestions.innerHTML = '';
        
        if (!suggestions || suggestions.length === 0) {
            chatSuggestions.classList.add('hidden');
            return;
        }

        suggestions.forEach(text => {
            const chip = document.createElement('button');
            chip.className = 'suggestion-chip';
            chip.type = 'button';
            chip.innerHTML = `💬 ${text}`;
            
            // 칩 클릭 시 입력창에 주입하고 자동으로 전송 처리
            chip.addEventListener('click', () => {
                followUpInput.value = text;
                sendChatMessage();
            });
            
            chatSuggestions.appendChild(chip);
        });

        chatSuggestions.classList.remove('hidden');
        scrollToChatBottom();
    }

    /**
     * 채팅 목록이 갱신될 때 스크롤을 최하단으로 부드럽게 내립니다.
     */
    function scrollToChatBottom() {
        setTimeout(() => {
            chatMessagesContainer.scrollTop = chatMessagesContainer.scrollHeight;
        }, 50);
    }

    // --- 8. 정신과 전문의 시점의 다정한 인지 분석 엔진 ---

    /**
     * 인지행동치료(CBT) 심리학 이론을 정신건강의학과 전문의의 따뜻하고 다정한 상담 톤으로 풀어내어
     * 일기를 해체 분석하고 현실적인 행동 대안과 동적 가이드를 도출합니다.
     * @param {string} text - 사용자가 입력한 일기 원문
     * @returns {{fact: string, interpretation: string, check: string, guideHTML: string}}
     */
        function analyzeText(text) {
        const cleanedText = text.replace(/\s+/g, ' ').trim();

        // 1. 한국어 물리 자극(사건/원인)과 주관적 반응(해석/감정)을 분리하는 한국어 클로즈 스플리터
        function splitDiaryClauses(input) {
            const splitRegex = /([가-힣\s]{2,18})(해서|어서|했더니|하길래|때문에|같아서|나서|느껴서|보여서|않아서|하고|있는데|왔는데|갔는데|보니|보니까|안해서|했으나|하지만|그래도|그러자|보고|접하고)/;
            const match = input.match(splitRegex);
            
            if (match) {
                const index = input.indexOf(match[0]) + match[0].length;
                return {
                    cause: input.substring(0, index).trim(),
                    reaction: input.substring(index).trim()
                };
            }
            
            if (input.includes(',')) {
                const parts = input.split(',');
                return { cause: parts[0].trim(), reaction: parts.slice(1).join(',').trim() };
            }
            
            const sentences = input.split(/[.!?]+/).map(s => s.trim()).filter(s => s.length > 0);
            if (sentences.length > 1) {
                return { cause: sentences[0], reaction: sentences.slice(1).join('. ') };
            }
            
            const words = input.split(' ');
            if (words.length > 3) {
                const mid = Math.floor(words.length / 2);
                return {
                    cause: words.slice(0, mid).join(' '),
                    reaction: words.slice(mid).join(' ')
                };
            }
            
            return { cause: input, reaction: "마음 한편에 묵직한 답답함과 속상함이 남아 있음" };
        }

        const clauses = splitDiaryClauses(cleanedText);
        const causePart = clauses.cause;
        const reactionPart = clauses.reaction;

        // 2. 인지 왜곡 규명을 위한 명사/주체 추출
        let subject = "상대방";
        const subjectCandidates = [];
        const subjectRegex = /([가-힣a-zA-Z]{2,8})(이|가|은|는|한테|에게|이랑|과|와)/g;
        let match;
        while ((match = subjectRegex.exec(cleanedText)) !== null) {
            const word = match[1];
            if (!["오늘", "내가", "나는", "어제", "내", "제", "제가", "그냥", "너무", "진짜", "갑자기", "조금", "항상", "맨날"].includes(word)) {
                subjectCandidates.push(word);
            }
        }
        if (subjectCandidates.length > 0) {
            subject = subjectCandidates[0];
        } else if (cleanedText.includes("내가") || cleanedText.includes("나는") || cleanedText.includes("제가")) {
            subject = "나 자신";
        }

        // 상태값 갱신 (추가 상담 코너에서 재활용하기 위함)
        currentAnalysis.subject = subject;
        currentAnalysis.causePart = causePart;
        currentAnalysis.reactionPart = reactionPart;

        // 3. 주관적 필터가 들어간 표현을 '있는 그대로의 사실(중립적인 일)'로 쉽게 풀어주는 사전
        const objectiveTranslations = [
            { key: "무시", obj: "내 발언이나 표현에 대하여 상대방이 즉시 대답을 하거나 고개를 끄덕이는 등 눈에 보이는 직접적인 피드백을 전달하지 않은 상황이에요. (당시 상대방이 이야기를 채 듣지 못했거나, 내면의 다른 고민으로 인해 집중하기 어려웠을 수 있는 중립적인 상태를 의미합니다.)" },
            { key: "한숨", obj: "상대방이 굳어 있는 얼굴 표정으로 입을 통해 크게 호흡을 내쉬며 청각적인 소리를 낸 행동이에요. (상대방이 현재 겪고 있는 개인적인 피로, 업무적 곤란함 등이 원인일 수 있으며, 그것이 나를 향한 원망이나 비난인지는 아직 확인되지 않은 상태입니다.)" },
            { key: "답장 안", obj: "메시지를 발송한 이후 상대방이 확인은 하였으나 현재 시각까지 답장을 전송하지 않아 상호 간에 대기가 발생한 상황이에요. (답변을 진중하게 정리하는 중이거나, 확인 직후 예기치 못한 돌발 일정으로 타이핑을 멈추었을 가능성도 큽니다.)" },
            { key: "답장이 없", obj: "메시지를 발송한 이후 현재 시각까지 상대방으로부터 답신 텍스트가 도착하지 않은 상태예요. (상대방이 핸드폰을 장시간 들여다볼 수 없는 바쁜 물리적 상황에 처해 있을 확률이 높습니다.)" },
            { key: "연락 안", obj: "전화나 메시지에 대하여 실시간 연결이 다소 지체되어 대화가 일시적으로 중단된 상태예요. (상대방의 개인적인 사정이나 신체적 컨디션 난조로 연락을 챙길 여유가 일시적으로 부족해진 상태일 수 있어요.)" },
            { key: "카톡", obj: "메시지가 수신인에게 정상 전달되었으나 답장이 지연되고 있는 시간적 흐름이에요. (메시지 내용에 대해 깊이 고민 중이거나, 읽은 순간 다른 급박한 연락이 와서 잊어버린 경우일 수 있습니다.)" },
            { key: "표정", obj: "상대방 안면의 미세한 안색이나 근육의 상태가 평소보다 다소 굳어 있거나 정적인 상태예요. (나 때문이 아니라 상대방 본인의 수면 부족, 피로 누적, 개인적인 복잡한 사정으로 인해 무표정한 안색이 형성되었을 확률이 매우 높습니다.)" },
            { key: "말투", obj: "상대방 목소리의 높낮이와 단어의 선택이 평소보다 다소 가라앉아 있거나 딱딱하게 느껴지는 상태예요. (상대방이 일시적으로 에너지가 소진되었거나, 감정적인 윤색 없이 단지 팩트만 전달하려는 평온한 소통 방식일 수 있습니다.)" },
            { key: "태도", obj: "상대방이 나를 대하는 반응의 속도나 제스처가 평소보다 다소 정적이고 건조해진 상태예요. (단순히 피곤하거나 상대방 스스로의 마음 여유가 부재하여 일시적으로 나타난 일반적인 모습일 수 있습니다.)" },
            { key: "화를 내", obj: "상대방이 평소보다 목소리 톤을 다소 크게 조절하거나, 단호함이 섞인 어휘를 선택해 의사를 표시한 상황이에요. (상대방의 평소 대화 소통 방식이 다소 서툴거나, 그 순간 감정 제어가 일시적으로 원활하지 못했던 상태일 수 있습니다.)" },
            { key: "지적", obj: "제출된 결과물이나 나의 특정 행위에 대하여 상대방이 수정 및 피드백이 필요하다고 이야기한 상황이에요. (나라는 존재에 대한 공격이나 평가 절하가 아니라, 결과물의 완성도를 더 정밀하게 다듬기 위한 객관적인 업무 조율 과정입니다.)" },
            { key: "실수", obj: "수행 과정 중에 사전에 구상했던 이상적인 기준에서 벗어나 약간의 차질이나 보완점이 식별된 상황이에요. (누구나 겪을 수 있는 자연스러운 시행착오이자 다음 단계를 배우는 평범한 학습 프로세스입니다.)" },
            { key: "잘못", obj: "기대했던 표준 경로에서 잠시 궤도를 벗어나 개선 처리가 필요해진 중립적인 물리적 현상이에요. (스스로를 책망하기보다는 부족한 부분을 차분하게 메워나가는 성장의 일부로 볼 수 있습니다.)" },
            { key: "망했", obj: "준비하고 실행하던 일련의 과정 중 특정 단계에서 차질이 발생해 수정 작업이 요구되는 상태예요. (인생 전체가 망가지진 않았으며, 단지 한 부분에 대한 '보완 및 보수 작업'이 필요한 담담한 문제입니다.)" },
            { key: "늦어", obj: "기존에 협의하여 약속했던 고정 시간보다 목적지 도달 시각이 물리적으로 뒤로 밀리게 된 지연 상태예요. (교통 체증이나 돌발 사건 등 개인이 완전히 통제하기 어려운 외적 변수가 원인일 가능성이 큽니다.)" },
        ];

        let translationText = `[ 팩트 체크 ] "${cleanedText}"라는 주관적 경험에 대응하는 객관적 외계 상황을 탐지하여 분리해 보았습니다.`;
        for (const item of objectiveTranslations) {
            if (cleanedText.includes(item.key)) {
                translationText = item.obj;
                break;
            }
        }

        // 4. 감정 왜곡 자극 단어를 기반으로 세부 인지적 오류 매칭 및 분석 보고서 생성
        let distortionTitle = "";
        let distortionDesc = "";
        let checkQuestions = [];
        let recommendedAction = "";
        let guideHTML = "";

        if (/(무시|답장|카톡|연락|한숨|표정|말투|태도|화를|거절|소외|소외감)/.test(cleanedText)) {
            distortionTitle = "상대방 마음 읽기 오류 & 개인화 오류";
            distortionDesc = `상대방의 외적인 소통 방식만을 보고 나를 싫어하거나 무시한다는 결론을 미리 내렸으나, 이는 상대방의 피로감이나 개인적 상황으로 인한 행동을 마치 나 때문인 것처럼 가혹하게 오해하는 인지적 왜곡입니다.`;
            currentAnalysis.feeling = "속상하고 답답한 마음";
            
            checkQuestions = [
                "• 상대방에게 내가 직접 서운함을 확인하거나, 상대방의 진짜 속마음을 입 밖으로 전해 들은 적이 있었나요?",
                "• 나 때문이 아니라 상대방 본인의 오늘 하루가 너무 피곤하고 지쳐서 무표정하거나 답장을 미루었을 가능성은 없을까요?"
            ];
            
            recommendedAction = `일어나지도 않은 상대방의 속마음을 추측하여 자책하지 말고, 먼저 내 따뜻한 돌봄에 시선을 돌려주세요.`;
            
            guideHTML = `
                <li><strong>마음 읽기 멈추기:</strong> 확실한 말로 확인하기 전까지 타인의 생각은 절대 알 수 없는 중립적인 미지의 영토입니다.</li>
                <li><strong>내 잘못이 아님을 상기하기:</strong> 타인의 차가운 안색이나 지연된 답장은 내 가치나 잘못과 100% 무관합니다.</li>
                <li><strong>편안한 환기로 주의 돌리기:</strong> 상대방을 향한 과도한 생각을 스마트폰을 내려두고 심호흡이나 차 한 잔으로 차단해 주세요.</li>
            `;
        } else if (/(한심|바보|실수|잘못|쓰레기|못하)/.test(cleanedText)) {
            distortionTitle = "나에게 아픈 이름표 붙이기 오류 & 기분대로 판단하기 오류";
            distortionDesc = `일시적인 실수나 서툰 행동 하나를 가지고 나라는 인격 전체에 '한심하다'는 가혹한 이름표를 붙여 상처를 주는 '꼬리표 붙이기'이자, 지금 내 기분이 나쁘니까 실제로도 내가 한심한 사람인 것 같다고 믿는 '기분 중심의 오류'입니다.`;
            currentAnalysis.feeling = "자책감과 서글픈 감정";
            
            checkQuestions = [
                "• '내가 실수를 범한 일시적인 행동'과 '나라는 소중한 인간의 존재 가치'는 완벽히 별개예요. 내가 실수했다고 해서 내 존재의 소중함이 모두 사라지는 것이 맞나요?",
                "• 지금 느끼는 비참하고 우울한 감정이 절대적인 진실인가요, 아니면 몸과 마음에 피로와 스트레스 호르몬이 일시적으로 쌓여 보내는 가짜 신호일까요?"
            ];
            
            recommendedAction = `나 자신을 향한 가혹한 비난을 멈추고, 나를 소중히 아껴주는 상담사 입장이 되어 지친 마음을 다정하게 감싸주세요.`;
            
            guideHTML = `
                <li><strong>행동과 정체성 엄격히 구분하기:</strong> 실수는 단순한 작업 오차일 뿐이며, 내 존재의 소중함을 훼손할 수 없습니다.</li>
                <li><strong>감정의 일시적 날씨 수용하기:</strong> 비가 내려도 하늘 자체가 망가지지 않듯, 자책이라는 감정의 소나기도 일시적인 날씨일 뿐입니다.</li>
                <li><strong>신체적 힐링을 최우선 삼기:</strong> 생각을 멈추려 애쓰는 대신, 먼저 따뜻한 목욕이나 충분한 수면으로 뇌의 피로를 풀어주세요.</li>
            `;
        } else {
            distortionTitle = "내 맘대로 단정 짓기 오류 & 흑백논리 오류";
            distortionDesc = `확실한 객관적 근거가 없음에도 내 불안에 이끌려 '결국 나쁜 일이다'라고 섣불리 단정 짓거나, 상황을 중립적으로 보지 못하고 성공 아니면 실패라는 양극단으로 바라보는 오류입니다.`;
            currentAnalysis.feeling = "혼란함과 두려운 마음";
            
            checkQuestions = [
                "• 내가 지금 속상해하며 내린 결론이, 객관적인 제3자나 법정에서도 100% 명백한 사실로 증명해 줄 수 있을 만큼 확실한 물리적인 실체와 물증을 가지고 있나요?",
                "• 지금 내 눈앞의 상황이 꼭 비극이 아니라, 아주 평범하게 흘러가거나 예상외로 원만하게 해결될 수 있는 또 다른 가능성은 정말 전혀 불가능할까요?"
            ];
            
            recommendedAction = `아직 오지 않은 미래나 타인의 시선 등 내 힘으로 통제할 수 없는 일을 잠시 내려두고, 내가 당장 가볍게 바꿀 수 있는 나의 영토에 집중해 보세요.`;
            
            guideHTML = `
                <li><strong>가설과 사실을 혼동하지 않기:</strong> 아무리 강한 예감이 들어도 확인된 구체적 물증이 없다면 아무리 불길한 예감도 단지 가상의 '가설'일 뿐입니다.</li>
                <li><strong>성공과 파국 사이의 넓은 지대 보기:</strong> 세상 모든 일은 100점과 0점만 존재하지 않으며, 대부분의 일상은 아주 무난한 회색 지대 속에서 안전하게 흘러갑니다.</li>
                <li><strong>통제 가능한 행동 시작하기:</strong> 내 손으로 당장 실천할 수 있는 가벼운 정돈이나 산책 등으로 무력감에서 빠르게 벗어나세요.</li>
            `;
        }

        // 5. 단일 현실 체크 요약 문단 생성
        let cleanFact = translationText.replace(/\n/g, ' ').trim();
        // Remove the default "[ 팩트 체크 ] ... 라는 주관적 경험에 대응하는 ..." boilerplate if it is present
        cleanFact = cleanFact.replace(/^\[ 팩트 체크 \]\s*".*?"라는\s*주관적\s*경험에\s*대응하는\s*/, '');
        cleanFact = cleanFact.replace(/객관적\s*외계\s*상황을\s*탐지하여\s*분리해\s*보았습니다\.?$/, '객관적인 상황입니다.');
        
        // Normalize sentence endings
        cleanFact = cleanFact
            .replace(/이에요\.$/, "입니다.")
            .replace(/예요\.$/, "입니다.")
            .replace(/요\.$/, "니다.");
            
        const firstQuestion = checkQuestions[0].replace(/^[•?\s]*/, '').trim(); // 첫 번째 질문 추출 및 기호 제거

        const summaryText = `• **객관적 사실:** ${cleanFact}
• **주관적 해석:** ${reactionPart} (인지적 왜곡: ${distortionTitle})
• **생각 깨우기:** ${firstQuestion}

**위의 요약 내용을 바탕으로, 아래에서 마인드 디렉터와 차분하게 대화를 나누어 보세요.**`;

        return { summaryText, guideHTML };
    }


});
