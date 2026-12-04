---
title: gallery test
category: 随笔
---

<!-- <div class="gallery">
    <img
        src="https://img.055933.xyz/random?type=img&orientation=landscape"
        alt="Table tennis table inside a bare-brick room with lots of light"
    />
    <img
        src="https://img.055933.xyz/random?type=img"
        alt="Table tennis table inside a bare-brick room with lots of light"
    /> 
    <img
        src="https://img.055933.xyz/random?type=img&orientation=landscape"
        alt="Table tennis table inside a bare-brick room with lots of light"
    /> 
    <img
        src="https://img.055933.xyz/random?type=img&orientation=landscape"
        alt="Table tennis table inside a bare-brick room with lots of light"
    /> 
</div> -->

![First photo](/images/art2.jpeg)
![First photo](https://img.055933.xyz/random?type=img)
![First photo](/images/art2.jpeg)

<style>
main p:has(> img + img) {
    display: flex;
    flex-wrap: nowrap;
    overflow-x: auto;
    overflow-y: hidden;
    -webkit-overflow-scrolling: touch;
    gap: 1.33rem;
    
    padding-bottom: 1rem;
}

main p:has(> img + img) > img {
    flex: 0 0 auto;
    width: 28rem;
    aspect-ratio: 16 / 10;
    object-fit: cover;
}

main p:has(> img + img) > img:focus {
    outline: none;
    box-shadow: none;
}

main p:has(> img + img)::-webkit-scrollbar {
    height: 1rem;
}

main p:has(> img + img)::-webkit-scrollbar-thumb {
    background-color: #38445b;
    border-radius: .25rem;
}

main p:has(> img + img)::-webkit-scrollbar-track {
    background-color: transparent;
    border: 1px solid #505c73;
    border-radius: .25rem;
}


</style>