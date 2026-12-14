import "vuetify/styles";
import "@mdi/font/css/materialdesignicons.css";
import { createVuetify } from "vuetify";

export default createVuetify({
  icons: {
    defaultSet: "mdi",
    aliases: {
      error: "mdi-alert",
    },
  },
  defaults: {
    VTextField: {
      variant: "underlined",
    },
    VCombobox: {
      variant: "underlined",
    },
  },
  theme: {
    themes: {
      light: {
        colors: {
          primary: "#1976D2",
          error: "#EF5350",
        },
      },
      dark: {
        colors: {
          primary: "#1976D2",
          error: "#EF5350",
        },
      },
    },
  },
});
