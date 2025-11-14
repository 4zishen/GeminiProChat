document.addEventListener('DOMContentLoaded', () => {
    const textGroups = document.querySelectorAll('.text-group');
    let currentAudio = null; // 用來追蹤目前正在播放的音檔

    textGroups.forEach(group => {
        group.addEventListener('click', () => {
            const audioSrc = group.getAttribute('data-audio');
            if (!audioSrc) {
                console.warn('找不到音檔來源:', group);
                return;
            }

            // 如果點擊的是正在播放的音檔，則暫停它
            if (currentAudio && !currentAudio.paused && currentAudio.src.includes(audioSrc)) {
                currentAudio.pause();
                currentAudio.currentTime = 0; // 重置播放時間
                return;
            }

            // 如果有其他音檔正在播放，先停止它
            if (currentAudio) {
                currentAudio.pause();
                currentAudio.currentTime = 0;
            }

            // 建立新的 Audio 物件並播放
            const newAudio = new Audio(`audios/${audioSrc}`); // 假設音檔放在 audios/ 資料夾
            newAudio.play().catch(error => {
                console.error('播放音檔時發生錯誤:', error);
                // 提醒使用者音檔可能尚未提供
                if (error.name === 'NotSupportedError' || error.message.includes('404')) {
                    alert(`提醒：音檔 "${audioSrc}" 目前無法播放，請確認檔案是否已上傳。`);
                }
            });

            currentAudio = newAudio;

            // 監聽播放結束事件
            newAudio.addEventListener('ended', () => {
                currentAudio = null;
            });
        });
    });
});
