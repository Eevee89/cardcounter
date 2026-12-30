import { defineStore } from 'pinia';
import { ref } from 'vue';
import { GameMode } from '@/types/GameMode';
import router, { getMenuUrl } from '@/router';

export const useRouterStore = defineStore('router', () => { 
    const selectedIndex = ref(0);

    const isSelected = (i: number) => selectedIndex.value === i;

    const switchMenu = async (menu: GameMode | 'games') => {
        switch (menu) {
            case ('incremental'):
                selectedIndex.value = 0;
                break;
            case ('free'):
                selectedIndex.value = 1;
                break;
            case ('tarot'):
                selectedIndex.value = 2;
                break;
            case ('games'):
                selectedIndex.value = 9999;
                break;
            default:
                selectedIndex.value = 0;
        }

        return await router.push(getMenuUrl(menu));
    }

    return {
        selectedIndex,
        switchMenu,
        isSelected
    }
});