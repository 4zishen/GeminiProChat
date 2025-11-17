document.addEventListener('DOMContentLoaded', () => {
    // 音訊播放功能
    const textGroups = document.querySelectorAll('.text-group');
    let currentAudio = null; // 用來追蹤目前正在播放的音檔

    textGroups.forEach(group => {
        group.addEventListener('click', () => {
            const audioSrc = group.getAttribute('data-audio');
            if (!audioSrc) {
                console.warn('找不到音檔來源:', group);
                return;
            }

            if (currentAudio && !currentAudio.paused && currentAudio.src.includes(audioSrc)) {
                currentAudio.pause();
                currentAudio.currentTime = 0;
                return;
            }

            if (currentAudio) {
                currentAudio.pause();
                currentAudio.currentTime = 0;
            }

            const newAudio = new Audio(`audios/${audioSrc}`);
            newAudio.play().catch(error => {
                console.error('播放音檔時發生錯誤:', error);
                if (error.name === 'NotSupportedError' || error.message.includes('404')) {
                    alert(`提醒：音檔 "${audioSrc}" 目前無法播放，請確認檔案是否已上傳。`);
                }
            });

            currentAudio = newAudio;

            newAudio.addEventListener('ended', () => {
                currentAudio = null;
            });
        });
    });

    // 使用 Leader-Line 繪製平滑曲線
    const prefixAnchor = document.getElementById('prefix-anchor');
    const lines = []; // 用於存放所有的線條物件

    if (prefixAnchor) {
        textGroups.forEach(group => {
            const line = new LeaderLine(
                prefixAnchor,
                group,
                {
                    path: 'arc', // 設置線條路徑為弧形
                    startSocket: 'right',
                    endSocket: 'left',
                    color: 'rgba(74, 118, 168, 0.8)', // 設置線條顏色
                    size: 2, // 設置線條粗細
                    startPlug: 'disc', // 起點樣式
                    endPlug: 'arrow1' // 終點樣式（可選）
                }
            );
            lines.push(line);
        });

        // 當視窗大小改變時，重新定位線條
        window.addEventListener('resize', () => {
            lines.forEach(line => line.position());
        });
    } else {
        console.error('找不到用於繪製線條的錨點元素 #prefix-anchor');
    }
});
