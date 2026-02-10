// setTimeout: 2초 후에 실행
setTimeout(() => {
    console.log("2초 후에 setTimeout 실행!");
}, 2000);

// setInterval: 1초마다 반복 실행, 5번 실행 후 종료
let intervalCount = 0;
let intervalId = setInterval(() => {
    intervalCount++;
    console.log(`${intervalCount}초마다 setInterval 실행!`);

    // 5초 후에 반복 멈추기
    if (intervalCount >= 5) {
        clearInterval(intervalId);
        console.log("setInterval이 종료되었습니다.");
    }
}, 1000);

// setImmediate: 이벤트 루프가 현재 실행 중인 작업을 끝낸 후 즉시 실행
setImmediate(() => {
    console.log("setImmediate 즉시 실행!");
});

// 참고로, 아래는 일반적인 코드 흐름
console.log("이것은 가장 먼저 실행되는 일반 로그입니다.");
