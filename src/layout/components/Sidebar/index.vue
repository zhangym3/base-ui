<template>
    <div :class="{'has-logo':showLogo}" :style="sidebarStyle">
        <logo v-if="showLogo" :collapse="isCollapse" />
        <el-scrollbar :class="settings.sideTheme" wrap-class="scrollbar-wrapper">
            <el-menu
                :default-active="activeMenu"
                :collapse="isCollapse"
                :background-color="menuBackgroundColor"
                :text-color="menuTextColor"
                :unique-opened="true"
                :active-text-color="settings.theme"
                :collapse-transition="false"
                mode="vertical"
            >
                <sidebar-item
                    v-for="(route, index) in sidebarRouters"
                    :key="route.path  + index"
                    :item="route"
                    :base-path="route.path"
                />
            </el-menu>
        </el-scrollbar>
    </div>
</template>

<script>
import { mapGetters, mapState } from "vuex"
import Logo from "./Logo.vue"
import SidebarItem from "./SidebarItem.vue"
import variables from "@/assets/styles/variables.js"

export default {
    components: { SidebarItem, Logo },
    computed: {
        ...mapState(["settings"]),
        ...mapGetters(["sidebarRouters", "sidebar"]),
        activeMenu() {
            const route = this.$route
            const { meta, path, query } = route
            // if set path, the sidebar will highlight the path you set
            if (meta.activeMenu) {
                return meta.activeMenu
            }
            const search = Object.keys(query || {})
                .sort()
                .map(key => `${encodeURIComponent(key)}=${encodeURIComponent(query[key])}`)
                .join('&')
            if (search) {
                return `${path}?${search}`
            }
            return path
        },
        showLogo() {
            return this.$store.state.settings.sidebarLogo
        },
        variables() {
            return variables
        },
        isCollapse() {
            return !this.sidebar.opened
        },
        menuBackgroundColor() {
            if (this.settings.sideTheme === 'theme-dark') {
                return this.settings.theme || '#0f766e'
            }
            return this.variables.menuLightBackground
        },
        menuTextColor() {
            if (this.settings.sideTheme === 'theme-dark') {
                return 'rgba(255, 255, 255, 0.72)'
            }
            return this.variables.menuLightColor
        },
        themeRgb() {
            const theme = (this.settings.theme || '#14b8a6').replace('#', '')
            const normalized = theme.length === 3
                ? `${theme[0]}${theme[0]}${theme[1]}${theme[1]}${theme[2]}${theme[2]}`
                : theme
            const red = parseInt(normalized.slice(0, 2), 16)
            const green = parseInt(normalized.slice(2, 4), 16)
            const blue = parseInt(normalized.slice(4, 6), 16)
            return `${red}, ${green}, ${blue}`
        },
        sidebarStyle() {
            if (this.settings.sideTheme !== 'theme-dark') {
                return {
                    backgroundColor: this.variables.menuLightBackground
                }
            }
            return {
                background: 'linear-gradient(180deg, var(--base-primary-strong) 0%, #174a46 100%)'
            }
        }
    }
}
</script>
