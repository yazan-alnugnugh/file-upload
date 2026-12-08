<template>
    <span class="fu-icon" :class="'fu-icon--' + name" aria-hidden="true">
        <span v-if="name === 'trash'" class="fu-icon-detail"></span>
    </span>
</template>

<script>
export default {
    props: { name: { type: String, required: true } },
};
</script>

<style scoped>
.fu-icon {
    display: inline-block;
    position: relative;
    flex: none;
    width: 1em;
    height: 1em;
    color: inherit;
}
.fu-icon::before, .fu-icon::after {
    box-sizing: border-box;
    position: absolute;
    content: "";
}
.fu-icon--media::before { inset: .05em; border: .075em solid; border-radius: .16em; }
.fu-icon--media::after {
    width: .38em;
    height: .38em;
    left: .27em;
    bottom: .18em;
    border-top: .075em solid;
    border-left: .075em solid;
    transform: rotate(45deg);
}
.fu-icon--file::before { inset: .01em .13em; border: .07em solid; border-radius: .12em; }
.fu-icon--file::after { width: .31em; top: .43em; left: .34em; height: .23em; border-block: .07em solid; }
.fu-icon--upload::before {
    width: .42em;
    height: .42em;
    top: .14em;
    left: .29em;
    border-top: .09em solid;
    border-left: .09em solid;
    transform: rotate(45deg);
}
.fu-icon--upload::after { left: .46em; top: .18em; bottom: .13em; border-left: .09em solid; }
.fu-icon--close::before, .fu-icon--close::after,
.fu-icon--plus::before, .fu-icon--plus::after {
    width: .72em;
    height: .09em;
    top: .455em;
    left: .14em;
    border-radius: 1em;
    background: currentColor;
}
.fu-icon--close::before { transform: rotate(45deg); }
.fu-icon--close::after { transform: rotate(-45deg); }
.fu-icon--plus::after { transform: rotate(90deg); }
.fu-icon--check::before {
    width: .63em;
    height: .36em;
    top: .23em;
    left: .18em;
    border-left: .09em solid;
    border-bottom: .09em solid;
    transform: rotate(-45deg);
}
.fu-icon--dot::before { inset: .29em; border-radius: 50%; background: currentColor; }
.fu-icon--stop::before { inset: .19em; border: .09em solid; border-radius: .11em; }
.fu-icon--alert::before { inset: .08em; border: .08em solid; border-radius: 50%; }
.fu-icon--alert::after {
    content: "!";
    inset: 0;
    font-size: .78em;
    line-height: 1.29;
    text-align: center;
    font-weight: 750;
}
.fu-icon--retry::before { inset: .15em; border: .09em solid; border-inline-end-color: transparent; border-radius: 50%; }
.fu-icon--retry::after { right: .04em; top: .12em; border: .16em solid transparent; border-top-color: currentColor; transform: rotate(22deg); }
.fu-icon--trash::before {
    inset: .28em .19em .07em;
    border: .09em solid;
    border-top: 0;
    border-radius: 0 0 .14em .14em;
}
.fu-icon--trash::after {
    inset: .23em .08em auto;
    height: .09em;
    border-radius: 1em;
    background: currentColor;
}
.fu-icon-detail {
    position: absolute;
    box-sizing: border-box;
    inset: .07em .33em auto;
    height: .21em;
    border: .09em solid;
    border-bottom: 0;
    border-radius: .10em .10em 0 0;
}
.fu-icon-detail::before, .fu-icon-detail::after {
    position: absolute;
    top: .27em;
    width: .08em;
    height: .25em;
    border-radius: 1em;
    background: currentColor;
    content: "";
}
.fu-icon-detail::before { left: -.075em; }
.fu-icon-detail::after { right: -.075em; }
</style>
