<template>
  <div>
    <div>
      <span v-if="description" class="description">
        {{ description }}
      </span>
    </div>
    <div>
      <span
        v-if="model.reference.id"
        :class="descriptionClasses['reference.id']"
        @mouseover="setHovers('reference.id')"
        @mouseleave="resetHovers('reference.id')"
      >
        {{ model.reference.id }}
      </span>

      <span v-if="model.reference.selector">(</span>

      <span
        v-if="model.reference.selector"
        :class="[getDescriptionClass('reference.selector.id')]"
      >
        {{ model.reference.selector.id }}
      </span>
      <span v-if="model.reference.selector">)</span>
      <span class="description">:</span>

      <span
        v-if="model.coordinate_system"
        :class="[getDescriptionClass('coordinate_system')]"
        @mouseover="setHovers('coordinate_system')"
        @mouseleave="resetHovers('coordinate_system')"
      >
        {{ model.coordinate_system }}
      </span>
      <span v-if="model.coordinate_system">.</span>

      <span
        v-if="model.variants && model.variants.length > 1"
        class="description"
        >[</span
      >

      <span v-if="model.location" class="description">
        <span
          v-if="model.location.type == 'point' && model.location.uncertain"
          class="description"
        >
          ?
        </span>
        <span
          v-if="model.location.type == 'point' && !model.location.uncertain"
          class="description"
        >
          ?
        </span>
      </span>

      <span v-if="model.variants" class="description">
        <span v-for="(variant, index) in model.variants" :key="index">
          <span v-if="variant.location" class="description">
            <span
              v-if="
                variant.location.type == 'point' && variant.location.uncertain
              "
              class="description"
            >
              ?
            </span>
            <span
              v-if="
                variant.location.type == 'point' && !variant.location.uncertain
              "
              class="description"
            >
              {{ variant.location.position }}
            </span>
          </span>
          <span v-if="variant.type != 'substitution'" class="description">
            {{ getVariantOperation(variant) }}
          </span>
        </span>
      </span>

      <span
        v-if="model.variants && model.variants.length > 1"
        class="description"
        >]</span
      >
    </div>
    <div v-for="(error, index) in errors" :key="index">
      <div class="error-message">
        {{ getMessage(error) }} <br />
        {{ getMessagePath(error) }}
      </div>
    </div>
    <div v-for="(info, index) in infos" :key="index">
      <div class="info-message">
        {{ getMessage(info) }} <br />
        {{ getMessagePath(info) }}
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: "NewModelView",
  props: {
    model: null,
    description: null,
    errors: null,
    infos: null,
  },
  data() {
    return {
      hovers: {},
      descriptionClasses: {},
    };
  },
  created: function () {
    this.descriptionClasses["reference.id"] =
      this.getDescriptionClass("reference.id");
  },
  methods: {
    getMessage: function (message) {
      if (message.details) {
        return message.details + " (" + message.code + ")";
      }
      return message;
    },
    getMessagePath: function (message) {
      if (message.paths) {
        return message.paths;
      }
      return "";
    },
    getVariantOperation: function (variant) {
      if (variant.type == "deletion") {
        return "del";
      }
      if (variant.type == "duplication") {
        return "dup";
      }
    },
    isPoint: function (location) {
      if (location.type === "point") {
        return true;
      } else {
        return false;
      }
    },
    getDescriptionClass: function (path) {
      if (this.errors) {
        for (var error of this.errors) {
          if (error.paths) {
            for (var error_path of error.paths) {
              if (error_path.join(".") == path) {
                if (this.hovers[path]) {
                  return "description-error-hover";
                } else {
                  return "description-error";
                }
              }
            }
          }
        }
      }
      if (this.infos) {
        for (var info of this.infos) {
          if (info.paths) {
            for (var info_path of info.paths) {
              if (info_path.join(".") === path) {
                if (this.hovers[path]) {
                  return "description-info-hover";
                } else {
                  return "description-info";
                }
              }
            }
          }
        }
      }
      return "description";
    },
    setHovers: function (path) {
      this.hovers[path] = true;
      this.descriptionClasses[path] = this.getDescriptionClass(path);
    },
    resetHovers: function (path) {
      this.hovers[path] = false;
      this.descriptionClasses[path] = this.getDescriptionClass(path);
    },
  },
};
</script>

<style scoped>
.info-message {
  margin: 10px 0;
  padding: 5px;
  font-family: monospace;
  background-color: rgb(var(--v-theme-info-1));
}

.info-message-hover {
  margin: 10px 0;
  padding: 5px;
  font-family: monospace;
  background-color: rgb(var(--v-theme-info-3));
}

.error-message {
  margin: 10px 0;
  padding: 5px;
  font-family: monospace;
  background-color: rgb(var(--v-theme-error-1));
}

.error-message-hover {
  margin: 10px 0;
  padding: 5px;
  font-family: monospace;
  background-color: rgb(var(--v-theme-error-2));
}

.description-info {
  margin: 0;
  padding: 0 1px;
  color: rgb(var(--v-theme-ink-blue));
  font-family: monospace;
  display: inline-block;
}

.description-info-hover {
  margin: 0;
  padding: 0 1px;
  color: rgb(var(--v-theme-ink-blue));
  font-family: monospace;
  background-color: rgb(var(--v-theme-info-3));
  display: inline-block;
}

.description-error {
  margin: 0;
  padding: 0 1px;
  color: rgb(var(--v-theme-ink-red));
  font-family: monospace;
  display: inline-block;
}

.description-error-hover {
  margin: 0;
  padding: 0 1px;
  color: rgb(var(--v-theme-ink-red));
  font-family: monospace;
  background-color: rgb(var(--v-theme-error-2));
  display: inline-block;
}

.description {
  margin: 0;
  padding: 0 1px;
  font-family: monospace;
  display: inline-block;
}

.description-hover {
  margin: 0;
  padding: 0 1px;
  font-family: monospace;
  display: inline-block;
  background-color: rgb(var(--v-theme-info-3));
}
</style>
