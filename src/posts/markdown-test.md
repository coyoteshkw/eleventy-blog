---
title: markdown test
---

---
__Advertisement :)__

- __[pica](https://nodeca.github.io/pica/demo/)__ - high quality and fast image
  resize in browser.
- __[babelfish](https://github.com/nodeca/babelfish/)__ - developer friendly
  i18n with plurals support and easy syntax.

You will like those projects!

---

这里应该有一个u标签 <u>君要臣死，臣不得不死</u>

这里应该有一个双下划线标签 <u class="double">总是是另一句话</u>

谁不想要一个<span class="em">沾上去就会睡着的枕头</span>呢

这里应该有一个剧透块。{% spoiler "我喜欢吃披萨" %}

这里应该有一个折叠块

{% collapse "打开一个折叠！" %}
这里面可以直接写 **Markdown** 语法。

甚至可以有列表：
- 第一点
- 第二点

```
<details>
    <summary>Life Story</summary>
  <div>Nothing special, I think you're pretty cool.</div>
</details>
```
{% endcollapse %}

<details>
    <summary>Life Story</summary>
  <div>Nothing special, I think you're pretty cool.</div>
</details>

这里应该有一个GitHub预览卡片

{% github "tailwindlabs/tailwindcss" %}

{% github "coyoteshkw/coyotec-blog" %}

{% github "zellij-org/zellij" %}

<!-- {% githubSocialCard "11ty/eleventy" %} -->

<!-- {% githubSocialCard "coyoteshkw/coyotec-blog" %} -->

<!-- {% ogImage "https://coyoteshkw.com" %} -->

这里应该有一个linkcard

{% linkCard "萨查日志", "https://coyoteshkw.com", "写点长一些的话吧看看健壮性" %}

{% linkCard "BEM", "https://www.getbem.com/", "CSS Method" %}

这里应该有一个术语解释

With <abbr title="Eleventy">11ty</abbr> you can use 
<abbr title="Cascading Style Sheets">CSS</abbr>.

## callout基础 9 种类型

> [!NOTE]
> 这是 Note 类型。应显示蓝色信息图标，图标颜色与左边框一致。

> [!TIP]
> 这是 Tip 类型。应显示绿色灯泡图标。

> [!INFO]
> 这是 Info 类型。应显示青色信息图标。

> [!WARNING]
> 这是 Warning 类型。应显示橙色警告三角图标。

> [!DANGER]
> 这是 Danger 类型。应显示红色危险图标。

> [!SUCCESS]
> 这是 Success 类型。应显示绿色对勾图标。

> [!QUESTION]
> 这是 Question 类型。应显示紫色问号图标。

> [!IMPORTANT]
> 这是 Important 类型。应显示粉色重要图标。

> [!CAUTION]
> 这是 Caution 类型。应显示深橙色/红色 caution 图标。

## 自定义标题

> [!NOTE] 自定义标题
> 标题不应再显示默认的 “Note”，但图标仍应保留。

> [!WARNING] 部署前必读
> 标题为中文时，图标和文字仍应水平居中对齐。

## 折叠语法

> [!NOTE]- 默认折叠的 Note
> 初始应处于收起状态，标题右侧显示向右箭头。
> 点击标题后展开，箭头变为向下。

> [!TIP]+ 默认展开的 Tip
> 初始应处于展开状态，标题右侧显示向下箭头。
> 点击后收起，箭头变为向右。

## 内容复杂度测试

> [!INFO] 包含列表和代码
> 下面是一段列表：
> - 第一项
> - 第二项
>
> 以及代码块：
>
> ```js
> console.log('hello admonition');
> ```
>
> 最后一段文字，用于检查 `.admonition-content` 的首尾 margin 是否被正确清除。

## 嵌套测试（如果插件支持嵌套 callout）

> [!NOTE] 外层 Note
> 外层内容。
>
> > [!TIP] 内层 Tip
> > 内层内容，用于检查嵌套时边框、背景和图标是否正常。

# h1 Heading 8-)
## h2 Heading
### h3 Heading
#### h4 Heading
##### h5 Heading
###### h6 Heading


## Horizontal Rules

___

---

***


## Typographic replacements

Enable typographer option to see result.

(c) (C) (r) (R) (tm) (TM) +-

test.. test... test..... test?..... test!....

!!!!!! ???? ,,  -- ---

"Smartypants, double quotes" and 'single quotes'


## Emphasis

**This is bold text**

__This is bold text__

*This is italic text*

_This is italic text_

~~Strikethrough~~


## Blockquotes


> Blockquotes can also be nested...
>> ...by using additional greater-than signs right next to each other...
> > > ...or with spaces between arrows.


## Lists

Unordered

+ Create a list by starting a line with `+`, `-`, or `*`
+ Sub-lists are made by indenting 2 spaces:
  - Marker character change forces new list start:
    * Ac tristique libero volutpat at
    + Facilisis in pretium nisl aliquet
    - Nulla volutpat aliquam velit
+ Very easy!

Ordered

1. Lorem ipsum dolor sit amet
2. Consectetur adipiscing elit
3. Integer molestie lorem at massa


1. You can use sequential numbers...
1. ...or keep all the numbers as `1.`

Start numbering with offset:

57. foo
1. bar


## Code

Inline `code`

Indented code

    // Some comments
    line 1 of code
    line 2 of code
    line 3 of code


Block code "fences"

```
Sample text here...
```

Syntax highlighting

``` js
const foo = function (bar) {
  return bar++;
};

console.log(foo(5));
```

## Tables

| Option | Description |
| ------ | ----------- |
| data   | path to data files to supply the data that will be passed into templates. |
| engine | engine to be used for processing templates. Handlebars is the default. |
| ext    | extension to be used for dest files. |

Right aligned columns

| Option | Description |
| ------:| -----------:|
| data   | path to data files to supply the data that will be passed into templates. |
| engine | engine to be used for processing templates. Handlebars is the default. |
| ext    | extension to be used for dest files. |


## Links

[link text](http://dev.nodeca.com)

[link with title](http://nodeca.github.io/pica/demo/ "title text!")

Autoconverted link https://github.com/nodeca/pica (enable linkify to see)


## Images

![Minion](https://octodex.github.com/images/minion.png)
![Stormtroopocat](https://octodex.github.com/images/stormtroopocat.jpg "The Stormtroopocat")

Like links, Images also have a footnote style syntax

![Alt text][id]

With a reference later in the document defining the URL location:

[id]: https://octodex.github.com/images/dojocat.jpg  "The Dojocat"


## Plugins

The killer feature of `markdown-it` is very effective support of
[syntax plugins](https://www.npmjs.org/browse/keyword/markdown-it-plugin).


### [Emojies](https://github.com/markdown-it/markdown-it-emoji)

> Classic markup: :wink: :cry: :laughing: :yum:
>
> Shortcuts (emoticons): :-) :-( 8-) ;)

see [how to change output](https://github.com/markdown-it/markdown-it-emoji#change-output) with twemoji.


### [Subscript](https://github.com/markdown-it/markdown-it-sub) / [Superscript](https://github.com/markdown-it/markdown-it-sup)

- 19^th^
- H~2~O


### [\<ins>](https://github.com/markdown-it/markdown-it-ins)

++Inserted text++


### [\<mark>](https://github.com/markdown-it/markdown-it-mark)

==Marked text==


### [Footnotes](https://github.com/markdown-it/markdown-it-footnote)

Footnote 1 link[^first].

[^first]: Footnote **can have markup** and multiple paragraphs(?).

Footnote 2 link[^second].

[^second]: Footnote text.

Inline footnote^[Text of inline footnote] definition.

Duplicated footnote reference[^second].


### [Definition lists](https://github.com/markdown-it/markdown-it-deflist)

Term 1

:   Definition 1
with lazy continuation.

Term 2 with *inline markup*

:   Definition 2

        { some code, part of Definition 2 }

    Third paragraph of definition 2.

_Compact style:_

Term 1
  ~ Definition 1

Term 2
  ~ Definition 2a
  ~ Definition 2b


### [Abbreviations](https://github.com/markdown-it/markdown-it-abbr)

This is HTML abbreviation example.

It converts "HTML", but keep intact partial entries like "xxxHTMLyyy" and so on.

*[HTML]: Hyper Text Markup Language

It converts "HTML", but keep intact partial entries like "xxxHTMLyyy" and so on.

### [Custom containers](https://github.com/markdown-it/markdown-it-container)

::: warning
*here be dragons*
:::

<style>
.fn {
  font-size: 0.85em;
  margin: 0.75em 0 1.25em;
  padding-left: 1em;
  /* 左侧竖线，区分于正文 */
  /* border-left: 2px solid #ddd; */
  color: #6b7280;
}

.fn p {
  margin: 0;
}

.fn a {
  text-decoration: none;
}

/* 让脚注标记看起来更轻量 */
.fn-noteref {
  font-size: 0.75em;
  vertical-align: super;
  text-decoration: none;
  /* color: #888; */
  /* color: #6b7280; */
}
</style>
