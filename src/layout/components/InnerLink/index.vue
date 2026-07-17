<template>
  <div :style="'height:' + height" v-loading="loading" element-loading-text="正在加载页面，请稍候！">
    <iframe
      :id="iframeId"
      style="width: 100%; height: 100%"
      :src="src"
      frameborder="no"
    ></iframe>
  </div>
</template>

<script>
function isConfiguredReportUrl(url) {
  const configuredUrl = import.meta.env.VITE_APP_REPORT_UI_URL
  if (!configuredUrl) {
    return false
  }
  try {
    const target = new URL(url, window.location.origin)
    const configured = new URL(configuredUrl, window.location.origin)
    return target.origin === configured.origin && target.pathname.startsWith(configured.pathname)
  } catch (e) {
    return false
  }
}

export default {
  props: {
    src: {
      type: String,
      default: "/"
    },
    iframeId: {
      type: String
    },
    hostContext: {
      type: Object,
      default: () => ({})
    }
  },
  data() {
    return {
      loading: false,
      height: document.documentElement.clientHeight - 94.5 + "px;"
    }
  },
  mounted() {
    var _this = this
    const iframeId = ("#" + this.iframeId).replace(/\//g, "\\/")
    const iframe = document.querySelector(iframeId)
    // iframe页面loading控制
    if (iframe.attachEvent) {
      this.loading = true
      iframe.attachEvent("onload", function () {
        _this.loading = false
      })
    } else {
      this.loading = true
      iframe.onload = function () {
        _this.loading = false
        _this.postHostContext(iframe)
      }
    }
    if (iframe && iframe.contentWindow) {
      this.postHostContext(iframe)
    }
  },
  methods: {
    postHostContext(iframe) {
      if (!iframe || !iframe.contentWindow || !isConfiguredReportUrl(this.src)) {
        return
      }
      const target = new URL(this.src, window.location.origin)
      iframe.contentWindow.postMessage({
        type: 'REPORT_HOST_CONTEXT',
        payload: this.hostContext || {}
      }, target.origin)
    }
  }
}
</script>
