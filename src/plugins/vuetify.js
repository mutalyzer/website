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
    // The visitor's choice (see App.vue), else the one of the system.
    defaultTheme: localStorage.getItem("theme") || "system",
    themes: {
      // Light: the Material colors used before dark mode; dark: their counterparts.
      light: {
        colors: {
          primary: "#1976D2",
          error: "#B71C1C", // red-darken-4
          warning: "#8D4A07", // brown-orange, readable on the tonal tint
          success: "#2E7D32", // green-darken-3
          info: "#0277BD", // light-blue-darken-3
          "surface-1": "#FAFAFA", // grey-lighten-5
          "surface-2": "#F5F5F5", // grey-lighten-4
          "surface-3": "#EEEEEE", // grey-lighten-3
          "surface-4": "#E0E0E0", // grey-lighten-2
          paper: "#FFFFFF",
          rail: "#E4E4E4",
          "info-1": "#E1F5FE", // light-blue-lighten-5
          "info-2": "#B3E5FC", // light-blue-lighten-4
          "info-3": "#81D4FA", // light-blue-lighten-3
          "error-1": "#FFFAFA",
          "error-2": "#FFCDD2", // red-lighten-4
          "error-3": "#FFF5F5",
          "warning-1": "#FFFBF5",
          "sequence-1": "#ECEFF1", // blue-grey-lighten-5
          "sequence-2": "#CFD8DC", // blue-grey-lighten-4
          "sequence-3": "#B0BEC5", // blue-grey-lighten-3
          mark: "#B8B8B8",
          ink: "#000000",
          "ink-grey": "#757575",
          "ink-grey-dark": "#616161",
          "ink-red": "#B71C1C",
          "ink-blue": "#01579B",
          "ink-indigo": "#1C1FB7",
          "ink-teal": "#004D40",
          "ink-blue-grey": "#455A64", // blue-grey-darken-2
          "ink-green": "#2E7D32", // green-darken-3
          tag: "#1B5E20", // green-darken-4
          marker: "#212121", // grey-darken-4
          exon: "#009688", // teal
          intron: "#9E9E9E", // grey
          "exon-border": "#000000",
          link: "#1565C0", // blue-darken-3
          "link-hover": "#0D47A1", // blue-darken-4
        },
      },
      dark: {
        colors: {
          primary: "#1976D2",
          error: "#E57373", // red-lighten-2
          "on-error": "#000000", // white on #E57373 is only 3:1
          success: "#3D7A41",
          info: "#2F6F96",
          warning: "#C98A3E",
          "surface-1": "#262626",
          "surface-2": "#2C2C2C",
          "surface-3": "#333333",
          "surface-4": "#3D3D3D",
          paper: "#212121",
          rail: "#3A3A3A",
          "info-1": "#102A36",
          "info-2": "#173B4D",
          "info-3": "#1F5875",
          "error-1": "#3A1E21",
          "error-2": "#5C2A30",
          "error-3": "#2E1C1E",
          "warning-1": "#3A2B16",
          "sequence-1": "#2B3236",
          "sequence-2": "#3B464C",
          "sequence-3": "#4D5B63",
          mark: "#5C5C5C",
          ink: "#E0E0E0",
          "ink-grey": "#9E9E9E",
          "ink-grey-dark": "#BDBDBD",
          "ink-red": "#EF9A9A",
          "ink-blue": "#81D4FA",
          "ink-indigo": "#9FA8DA",
          "ink-teal": "#80CBC4",
          "ink-blue-grey": "#B0BEC5", // blue-grey-lighten-3
          "ink-green": "#4CAF50",
          tag: "#81C784",
          marker: "#BDBDBD",
          exon: "#3D8B83",
          intron: "#6B6B6B",
          "exon-border": "#262626", // a gap, as the surface-1 background
          link: "#90CAF9",
          "link-hover": "#BBDEFB",
        },
      },
    },
  },
});
