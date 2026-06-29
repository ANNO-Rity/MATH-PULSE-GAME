const { createApp, ref, computed, onMounted, nextTick } = Vue;

      createApp({
        setup() {
          // Audio Engine Initializer
          const audioCtx = ref(null);
          const soundEnabled = ref(true);

          const initAudio = () => {
            if (!audioCtx.value) {
              audioCtx.value = new (
                window.AudioContext || window.webkitAudioContext
              )();
            }
          };

          const playTone = (freq, type, duration, vol = 0.1) => {
            if (!soundEnabled.value) return;
            try {
              initAudio();
              if (audioCtx.value.state === "suspended") {
                audioCtx.value.resume();
              }
              const osc = audioCtx.value.createOscillator();
              const gain = audioCtx.value.createGain();
              osc.type = type;
              osc.frequency.setValueAtTime(freq, audioCtx.value.currentTime);

              gain.gain.setValueAtTime(vol, audioCtx.value.currentTime);
              gain.gain.exponentialRampToValueAtTime(
                0.0001,
                audioCtx.value.currentTime + duration,
              );

              osc.connect(gain);
              gain.connect(audioCtx.value.destination);

              osc.start();
              osc.stop(audioCtx.value.currentTime + duration);
            } catch (e) {
              console.warn("Audio Context blocked or not supported", e);
            }
          };

          const playChime = (success) => {
            if (success) {
              playTone(523.25, "triangle", 0.2, 0.15); // C5
              setTimeout(() => playTone(659.25, "triangle", 0.25, 0.15), 80); // E5
            } else {
              playTone(180, "sawtooth", 0.4, 0.2); // Low Buzz
            }
          };

          // Canvas Confetti System
          const triggerConfetti = () => {
            const canvas = document.getElementById("confetti-canvas");
            if (!canvas) return;
            const ctx = canvas.getContext("2d");
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;

            let particles = [];
            const colors = [
              "#6366f1",
              "#a855f7",
              "#ec4899",
              "#10b981",
              "#f59e0b",
            ];

            for (let i = 0; i < 120; i++) {
              particles.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height - canvas.height,
                r: Math.random() * 6 + 4,
                d: Math.random() * canvas.height,
                color: colors[Math.floor(Math.random() * colors.length)],
                tilt: Math.random() * 10 - 5,
                tiltAngleIncremental: Math.random() * 0.07 + 0.02,
                tiltAngle: 0,
              });
            }

            function draw() {
              ctx.clearRect(0, 0, canvas.width, canvas.height);
              particles.forEach((p, index) => {
                p.tiltAngle += p.tiltAngleIncremental;
                p.y += (Math.cos(p.d) + 3 + p.r / 2) / 2;
                p.tilt = Math.sin(p.tiltAngle - index / 3) * 15;

                ctx.beginPath();
                ctx.lineWidth = p.r;
                ctx.strokeStyle = p.color;
                ctx.moveTo(p.x + p.tilt + p.r / 2, p.y);
                ctx.lineTo(p.x + p.tilt, p.y + p.tilt + p.r / 2);
                ctx.stroke();
              });

              update();
            }

            let animationFrame;
            function update() {
              let remaining = particles.filter((p) => p.y < canvas.height);
              if (remaining.length > 0) {
                particles = remaining;
                animationFrame = requestAnimationFrame(draw);
              } else {
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                cancelAnimationFrame(animationFrame);
              }
            }
            draw();
          };

          // Configuration list
          const operationsList = [
            { name: "Addition", symbol: "+" },
            { name: "Subtraction", symbol: "−" },
            { name: "Multiplication", symbol: "×" },
            { name: "Division", symbol: "÷" },
          ];

          const difficultySettings = {
            easy: { desc: "Single digits (1-10)", min: 1, max: 10 },
            medium: { desc: "Double digits (10-50)", min: 10, max: 50 },
            hard: { desc: "Extreme master (50-100)", min: 50, max: 100 },
          };

          // Game Reactive States
          const gameState = ref("config"); // 'config' | 'countdown' | 'playing' | 'summary'
          const selectedOperators = ref(["Addition"]);
          const config = ref({
            difficulty: "easy",
            timerDuration: 30,
            allowNegatives: false,
          });

          const countdownTimer = ref(3);
          const timer = ref(0);
          const currentQuestion = ref({
            num1: 0,
            num2: 0,
            symbol: "+",
            operatorName: "",
            correctAnswer: 0,
          });
          const userAnswer = ref("");
          const triggerShake = ref(false);

          // Stats trackers
          const score = ref({
            correct: 0,
            incorrect: 0,
            points: 0,
            streak: 0,
            maxStreak: 0,
          });
          const history = ref([]); // array of { questionText, userAnswer, correctAnswer, isCorrect, timeSpent }
          const streak = computed(() => score.value.streak);
          const totalAnswered = computed(
            () => score.value.correct + score.value.incorrect,
          );
          const accuracy = computed(() => {
            if (totalAnswered.value === 0) return 100;
            return Math.round(
              (score.value.correct / totalAnswered.value) * 100,
            );
          });

          const avgSpeed = computed(() => {
            if (history.value.length === 0) return 0;
            const total = history.value.reduce(
              (acc, curr) => acc + curr.timeSpent,
              0,
            );
            return (total / history.value.length).toFixed(1);
          });

          // Progressive Timer percentage for visual progress loader
          const timerPercentage = computed(() => {
            return (timer.value / config.value.timerDuration) * 100;
          });

          // Toast notifications
          const toast = ref({ show: false, message: "" });
          const showToast = (msg) => {
            toast.value.message = msg;
            toast.value.show = true;
            setTimeout(() => (toast.value.show = false), 3000);
          };

          // Focus helper for hidden input field
          const answerInput = ref(null);
          const focusInput = () => {
            nextTick(() => {
              if (answerInput.value) {
                answerInput.value.focus();
              }
            });
          };

          // Operator toggle validator
          const toggleOperator = (op) => {
            const idx = selectedOperators.value.indexOf(op);
            if (idx > -1) {
              if (selectedOperators.value.length > 1) {
                selectedOperators.value.splice(idx, 1);
              } else {
                showToast("Select at least one math operation!");
              }
            } else {
              selectedOperators.value.push(op);
            }
          };

          // Toggling global sound variable
          const toggleSound = () => {
            soundEnabled.value = !soundEnabled.value;
            showToast(
              soundEnabled.value
                ? "Dynamic sounds: Enabled"
                : "Dynamic sounds: Disabled",
            );
          };

          // Key Press mechanics for Custom Keypad
          const pressKey = (val) => {
            if (val === "Clear") {
              userAnswer.value = "";
            } else if (val === "-") {
              if (userAnswer.value.startsWith("-")) {
                userAnswer.value = userAnswer.value.substring(1);
              } else {
                userAnswer.value = "-" + userAnswer.value;
              }
            } else {
              userAnswer.value += val;
            }
            focusInput();
          };

          // Generator: Creates balanced equations dynamically based on difficult range parameters
          const generateQuestion = () => {
            const activeOps = selectedOperators.value;
            const chosenOp =
              activeOps[Math.floor(Math.random() * activeOps.length)];
            const diffLimit = difficultySettings[config.value.difficulty];

            let num1 = 0;
            let num2 = 0;
            let correctAnswer = 0;
            let symbol = "+";

            switch (chosenOp) {
              case "Addition":
                num1 =
                  Math.floor(
                    Math.random() * (diffLimit.max - diffLimit.min + 1),
                  ) + diffLimit.min;
                num2 =
                  Math.floor(
                    Math.random() * (diffLimit.max - diffLimit.min + 1),
                  ) + diffLimit.min;
                correctAnswer = num1 + num2;
                symbol = "+";
                break;
              case "Subtraction":
                num1 =
                  Math.floor(
                    Math.random() * (diffLimit.max - diffLimit.min + 1),
                  ) + diffLimit.min;
                num2 =
                  Math.floor(
                    Math.random() * (diffLimit.max - diffLimit.min + 1),
                  ) + diffLimit.min;

                // Prevent negative numbers unless explicit allowed
                if (!config.value.allowNegatives && num1 < num2) {
                  const temp = num1;
                  num1 = num2;
                  num2 = temp;
                }
                correctAnswer = num1 - num2;
                symbol = "−";
                break;
              case "Multiplication":
                // Clamp multiplication slightly to maintain realistic speeds
                const multMin =
                  config.value.difficulty === "easy" ? 2 : diffLimit.min - 5;
                const multMax = config.value.difficulty === "easy" ? 9 : 12;
                num1 =
                  Math.floor(Math.random() * (multMax - multMin + 1)) + multMin;
                num2 = Math.floor(Math.random() * (9 - 2 + 1)) + 2;
                correctAnswer = num1 * num2;
                symbol = "×";
                break;
              case "Division":
                // Generate perfect integer divisions by working in reverse
                const divMin = config.value.difficulty === "easy" ? 2 : 5;
                const divMax = config.value.difficulty === "easy" ? 9 : 12;
                const targetQuotient =
                  Math.floor(Math.random() * (divMax - divMin + 1)) + divMin;
                num2 = Math.floor(Math.random() * (9 - 2 + 1)) + 2; // Denominator
                num1 = targetQuotient * num2; // Numerator
                correctAnswer = targetQuotient;
                symbol = "÷";
                break;
            }

            currentQuestion.value = {
              num1,
              num2,
              symbol,
              operatorName: chosenOp,
              correctAnswer,
            };
            userAnswer.value = "";
            lastQuestionTime = Date.now();
            focusInput();
          };

          let lastQuestionTime = 0;
          let timerInterval = null;

          // Game Loop Core Initializers
          const startCountdown = () => {
            initAudio();
            gameState.value = "countdown";
            countdownTimer.value = 3;
            playTone(400, "square", 0.1, 0.1);

            const countInt = setInterval(() => {
              countdownTimer.value--;
              if (countdownTimer.value > 0) {
                playTone(400, "square", 0.1, 0.1);
              } else {
                clearInterval(countInt);
                playTone(800, "square", 0.3, 0.15); // Start buzz sound
                startGame();
              }
            }, 1000);
          };

          const startGame = () => {
            gameState.value = "playing";
            // Reset match scores
            score.value = {
              correct: 0,
              incorrect: 0,
              points: 0,
              streak: 0,
              maxStreak: 0,
            };
            history.value = [];
            timer.value = config.value.timerDuration;

            generateQuestion();

            // Active Game clock ticker
            timerInterval = setInterval(() => {
              timer.value--;

              // Low time warning ticker sound
              if (timer.value <= 5 && timer.value > 0) {
                playTone(900, "sine", 0.05, 0.08);
              }

              if (timer.value <= 0) {
                endGame();
              }
            }, 1000);
          };

          // Evaluates user performance and scores
          const submitAnswer = () => {
            const cleanAnswer = parseInt(userAnswer.value.trim());
            if (isNaN(cleanAnswer)) return;

            const timeSpent = (Date.now() - lastQuestionTime) / 1000;
            const isCorrect =
              cleanAnswer === currentQuestion.value.correctAnswer;

            if (isCorrect) {
              score.value.correct++;
              score.value.streak++;
              if (score.value.streak > score.value.maxStreak) {
                score.value.maxStreak = score.value.streak;
              }

              // Point Calculation Multipliers based on response speed & streaks
              let basePoints =
                config.value.difficulty === "easy"
                  ? 100
                  : config.value.difficulty === "medium"
                    ? 250
                    : 500;
              const speedFactor = Math.max(0.2, 2.0 - timeSpent / 5.0); // Speed bonus capped at 5 seconds
              const streakBonus = Math.floor(score.value.streak / 3) * 50;

              score.value.points += Math.round(
                basePoints * speedFactor + streakBonus,
              );
              playChime(true);
            } else {
              score.value.incorrect++;
              score.value.streak = 0; // reset streak back
              playChime(false);
              triggerShake.value = true;
              setTimeout(() => (triggerShake.value = false), 400); // UI shake reset
            }

            // Save result objects to tracking history list
            history.value.push({
              questionText: `${currentQuestion.value.num1} ${currentQuestion.value.symbol} ${currentQuestion.value.num2}`,
              userAnswer: cleanAnswer,
              correctAnswer: currentQuestion.value.correctAnswer,
              isCorrect,
              timeSpent,
            });

            generateQuestion();
          };

          const forfeitGame = () => {
            endGame();
          };

          const endGame = () => {
            clearInterval(timerInterval);
            gameState.value = "summary";

            // High Accuracy bonus effect trigger
            if (accuracy.value >= 80 && score.value.correct > 3) {
              setTimeout(() => {
                triggerConfetti();
                playTone(523.25, "sine", 0.15, 0.1);
                setTimeout(() => playTone(659.25, "sine", 0.15, 0.1), 100);
                setTimeout(() => playTone(783.99, "sine", 0.15, 0.1), 200);
                setTimeout(() => playTone(1046.5, "sine", 0.4, 0.25), 300);
              }, 200);
            }
          };

          const resetToConfig = () => {
            gameState.value = "config";
          };

          // Copy Match Summary to user clipboard helper
          const viewPerformanceMetrics = () => {
            const textToCopy = `Math Challenge Summary \n━━━━━━━━━━━━━━━━━━━━\nScore: ${score.value.points} pts\nAccuracy: ${accuracy.value}%\nQuestions Answered: ${totalAnswered.value}\nAverage response time: ${avgSpeed.value}s\nDifficulty Setting: ${config.value.difficulty.toUpperCase()}\n━━━━━━━━━━━━━━━━━━━━`;

            // Native iframe proof backup copy technique
            const tempInput = document.createElement("textarea");
            tempInput.value = textToCopy;
            document.body.appendChild(tempInput);
            tempInput.select();
            document.execCommand("copy");
            document.body.removeChild(tempInput);

            showToast("Results Summary Copied!");
          };

          // Initialize document focus
          onMounted(() => {
            focusInput();
          });

          return {
            operationsList,
            difficultySettings,
            gameState,
            selectedOperators,
            config,
            countdownTimer,
            timer,
            currentQuestion,
            userAnswer,
            triggerShake,
            score,
            history,
            streak,
            totalAnswered,
            accuracy,
            avgSpeed,
            timerPercentage,
            toast,
            soundEnabled,
            answerInput,
            focusInput,
            toggleOperator,
            toggleSound,
            pressKey,
            startCountdown,
            submitAnswer,
            forfeitGame,
            resetToConfig,
            viewPerformanceMetrics,
          };
        },
      }).mount("#app");