import type { Component } from "./tools/cem-utils";
import { EXCLUDED_TYPES, getComponentDetailsTemplate } from "./tools/cem-utils";
import type {
  CssSet,
  CssValue,
  Options,
  Tag,
  TagAttribute,
  Value,
  VsCssProperty,
} from "./types";
import type * as schema from "custom-elements-manifest/schema";
import { toKebabCase } from "./tools/utilities";

export function getCssPropertyList(
  components: Component[],
  cssSets?: CssSet[],
): VsCssProperty[] {
  return (
    components?.map((component) => {
      return (
        (component as Component).cssProperties?.map((prop) => {
          return {
            name: prop.name,
            description: prop.description,
            values: getCssPropertyValues(prop?.type?.text, cssSets),
          };
        }) || []
      );
    }) || []
  ).flat();
}

export function getCssPartList(components: Component[]) {
  return (
    components?.map((component) => {
      return (
        (component as Component).cssParts?.map((prop) => {
          return {
            name: `::part(${prop.name})`,
            description: prop.description,
          };
        }) || []
      );
    }) || []
  ).flat();
}

export function getCssPropertyValues(
  value?: string,
  cssSets?: CssSet[],
): CssValue[] {
  if (!value) {
    return [];
  }

  if (value.trim().startsWith("set")) {
    return getValueSet(value, cssSets);
  }

  return getCssValues(value);
}

export function getValueSet(value: string, cssSets?: CssSet[]): CssValue[] {
  const setName = value.split(":")[1];
  const valueSet =
    cssSets?.find((x) => x.name.trim() === setName)?.values || [];

  return valueSet.map((x) => {
    if (typeof x === "string") {
      return {
        name: getCssNameValue(x),
      };
    } else {
      return { ...x, name: getCssNameValue(x.name) };
    }
  });
}

export function getCssValues(value: string): CssValue[] {
  return getLiteralValues(value).map((x) => ({ name: getCssNameValue(x) }));
}

/**
 * Returns the literal values of a type (ex: `'primary' | 'secondary'` or `--a|4px`).
 * Returns an empty array for types that are not a list of literals, such as `string` or `Size`.
 * @param typeText the type text from the Custom Elements Manifest
 */
export function getLiteralValues(typeText?: string): string[] {
  if (!typeText) {
    return [];
  }

  const separator = typeText.includes("|") ? "|" : ",";
  const members = typeText.split(separator).map((x) => x.trim());
  const values: string[] = [];

  for (const member of members) {
    const quoted = member.match(/^(['"])(.*)\1$/);
    if (quoted) {
      values.push(quoted[2]);
    } else if (
      members.length === 1 ||
      EXCLUDED_TYPES.includes(member) ||
      !/^[^\s<>()[\]{}:;,'"]+$/.test(member)
    ) {
      return [];
    } else {
      values.push(member);
    }
  }

  return values;
}

function getCssNameValue(value: string) {
  return !value ? "" : value.startsWith("--") ? `var(${value})` : value;
}

export function getTagList(components: Component[], options: Options): Tag[] {
  return (
    components?.map((component) => {
      return {
        name: `${options.prefix}${component.tagName || toKebabCase(component.name)}${options.suffix}`,
        description: getComponentDetailsTemplate(component, options!),
        attributes: getComponentAttributes(component, options?.typesSrc),
        references: options?.referencesTemplate
          ? options.referencesTemplate(component.name, component.tagName)
          : [],
      };
    }) || []
  );
}

export function getComponentAttributes(
  component: Component,
  typesSrc?: string,
) {
  const attributes: TagAttribute[] = [];
  component?.attributes?.forEach((attr) => {
    const existingAttr = attributes.find(
      (x) => x.name === attr.name || x.name === attr.fieldName,
    );
    if (existingAttr) {
      return;
    }

    attributes.push({
      name: attr.name || attr.fieldName,
      description: attr.description,
      values: getAttributeValues(attr, typesSrc),
    } as TagAttribute);
  });

  return attributes;
}

export function getAttributeValues(
  attr: schema.Attribute,
  typesSrc = "type",
): Value[] {
  const typeText = (attr as any)[typesSrc]?.text || attr.type?.text;
  return getLiteralValues(typeText).map((option) => {
    return {
      name: option,
    };
  });
}
