# ویرایشگر HTML، CSS و JavaScript

یک ویرایشگر تحت وب برای نوشتن و اجرای کدهای HTML، CSS و JavaScript، همراه با ابزارهای کمکی توسعه و بررسی کیفیت.

## امکانات و ساختار کلی

- محیط اصلی برنامه در فایل‌های ریشه‌ای `index.html`، `style.css` و `script.js` قرار دارد.
- ترجمه‌های فارسی و انگلیسی در پوشه `locales/` نگهداری می‌شوند.
- قابلیت‌های مستقل برنامه در `src/features/` سازمان‌دهی شده‌اند؛ از جمله مدیریت پشتیبان، بازگردانی، بازرس عناصر، درج سریع، تنظیمات، پیشنهاد کد، درخت واژه و فضای کاری.
- کدهای مشترک و اعتبارسنجی در `src/shared/` قرار دارند.
- آزمون‌های مرورگر در `tests/browser/` و اسکریپت‌های بررسی و ساخت در `scripts/` هستند.

## پیش‌نیازها

- Node.js
- نصب وابستگی‌های پروژه با دستور:

```bash
npm install
```

## دستورهای پروژه

```bash
npm test
npm run test:browser
npm run check:index
npm run check:main
npm run build:main
npm run build:pages
```

## درخت پوشه‌ها و فایل‌ها

این فهرست، ساختار فایل‌های موجود در مخزن هنگام ایجاد این README را نشان می‌دهد:

```text
├── .github/
│
 
 
 
└
─
─
 
w
o
r
k
f
l
o
w
s
/


│


 


 


 


 


 


 


 


├


─


─


 


c


h


e


c


k


-


i


n


d


e


x


.


y


m


l






│


 


 


 


 


 


 


 


├


─


─


 


c


o


m


p


a


n


y


-


d


e


l


i


v


e


r


y


.


y


m


l






│


 


 


 


 


 


 


 


└


─


─


 


d


e


p


l


o


y


-


p


a


g


e


s


.


y


m


l
├── locales/
│
 
 
 
├
─
─
 
e
n
.
j
s


│
 
 
 
└
─
─
 
f
a
.
j
s
├── scripts/
│
 
 
 
├
─
─
 
b
u
i
l
d
-
c
l
o
u
d
f
l
a
r
e
-
p
a
g
e
s
.
m
j
s


│
 
 
 
├
─
─
 
b
u
i
l
d
-
t
e
s
t
-
e
d
i
t
o
r
.
m
j
s


│
 
 
 
├
─
─
 
c
h
e
c
k
-
b
a
c
k
u
p
-
r
e
s
t
o
r
e
.
m
j
s


│
 
 
 
├
─
─
 
c
h
e
c
k
-
c
o
l
o
r
-
p
i
c
k
e
r
.
m
j
s


│
 
 
 
├
─
─
 
c
h
e
c
k
-
e
d
i
t
o
r
-
c
o
d
e
-
p
r
o
c
e
s
s
i
n
g
.
m
j
s


│
 
 
 
├
─
─
 
c
h
e
c
k
-
e
d
i
t
o
r
-
o
v
e
r
l
a
y
-
a
l
i
g
n
m
e
n
t
.
m
j
s


│
 
 
 
├
─
─
 
c
h
e
c
k
-
i
n
d
e
x
-
i
n
t
e
g
r
i
t
y
.
m
j
s


│
 
 
 
├
─
─
 
c
h
e
c
k
-
l
a
y
o
u
t
-
r
e
s
p
o
n
s
i
v
e
.
m
j
s


│
 
 
 
├
─
─
 
c
h
e
c
k
-
l
o
c
a
l
e
s
.
m
j
s


│
 
 
 
├
─
─
 
c
h
e
c
k
-
p
r
e
v
i
e
w
-
m
e
s
s
a
g
e
s
.
m
j
s


│
 
 
 
├
─
─
 
c
h
e
c
k
-
s
e
t
t
i
n
g
s
-
b
u
t
t
o
n
-
p
l
a
c
e
m
e
n
t
.
m
j
s


│
 
 
 
├
─
─
 
c
h
e
c
k
-
s
e
t
t
i
n
g
s
-
d
i
a
l
o
g
-
k
e
y
b
o
a
r
d
.
m
j
s


│
 
 
 
├
─
─
 
c
h
e
c
k
-
s
t
a
n
d
a
l
o
n
e
-
e
d
i
t
o
r
.
m
j
s


│
 
 
 
├
─
─
 
c
h
e
c
k
-
w
o
r
d
-
t
r
e
e
-
k
e
y
b
o
a
r
d
.
m
j
s


│
 
 
 
├
─
─
 
c
h
e
c
k
-
w
o
r
k
f
l
o
w
-
s
e
c
u
r
i
t
y
.
m
j
s


│
 
 
 
├
─
─
 
r
u
n
-
c
h
e
c
k
s
.
m
j
s


│
 
 
 
└
─
─
 
s
e
r
v
e
-
b
r
o
w
s
e
r
-
t
e
s
t
s
.
m
j
s
├── src/
│
 
 
 
├
─
─
 
f
e
a
t
u
r
e
s
/


│


 


 


 


│


 


 


 


├


─


─


 


b


a


c


k


u


p


-


r


e


s


t


o


r


e


/






│






 






 






 






│






 






 






 






│






 






 






 






├






─






─






 






b






a






c






k






u






p






-






r






e






s






t






o






r






e






.






c






s






s














│






 






 






 






│






 






 






 






│






 






 






 






└






─






─






 






b






a






c






k






u






p






-






r






e






s






t






o






r






e






.






j






s






│


 


 


 


│


 


 


 


├


─


─


 


e


l


e


m


e


n


t


-


i


n


s


p


e


c


t


o


r


/






│






 






 






 






│






 






 






 






│






 






 






 






├






─






─






 






e






l






e






m






e






n






t






-






i






n






s






p






e






c






t






o






r






.






c






s






s














│






 






 






 






│






 






 






 






│






 






 






 






├






─






─






 






e






l






e






m






e






n






t






-






i






n






s






p






e






c






t






o






r






.






j






s














│






 






 






 






│






 






 






 






│






 






 






 






├






─






─






 






p






r






e






v






i






e






w






-






b






r






i






d






g






e






.






j






s














│






 






 






 






│






 






 






 






│






 






 






 






└






─






─






 






s






o






u






r






c






e






-






r






e






s






o






l






v






e






r






.






j






s






│


 


 


 


│


 


 


 


├


─


─


 


q


u


i


c


k


-


i


n


s


e


r


t


/






│






 






 






 






│






 






 






 






│






 






 






 






├






─






─






 






q






u






i






c






k






-






i






n






s






e






r






t






.






c






s






s














│






 






 






 






│






 






 






 






│






 






 






 






└






─






─






 






q






u






i






c






k






-






i






n






s






e






r






t






.






j






s






│


 


 


 


│


 


 


 


├


─


─


 


s


e


t


t


i


n


g


s


/






│






 






 






 






│






 






 






 






│






 






 






 






├






─






─






 






s






e






t






t






i






n






g






s






.






c






s






s














│






 






 






 






│






 






 






 






│






 






 






 






└






─






─






 






s






e






t






t






i






n






g






s






.






j






s






│


 


 


 


│


 


 


 


├


─


─


 


s


u


g


g


e


s


t


i


o


n


s


/






│






 






 






 






│






 






 






 






│






 






 






 






├






─






─






 






d






a






t






a






/














│














 














 














 














│














 














 














 














│














 














 














 














│














 














 














 














├














─














─














 














c














s














s














-














s














u














g














g














e














s














t














i














o














n














s














.














j














s






























│














 














 














 














│














 














 














 














│














 














 














 














│














 














 














 














├














─














─














 














h














t














m














l














-














s














u














g














g














e














s














t














i














o














n














s














.














j














s






























│














 














 














 














│














 














 














 














│














 














 














 














│














 














 














 














└














─














─














 














j














s














-














s














u














g














g














e














s














t














i














o














n














s














.














j














s














│






 






 






 






│






 






 






 






│






 






 






 






├






─






─






 






m






a






n






a






g






e






r






/














│














 














 














 














│














 














 














 














│














 














 














 














│














 














 














 














├














─














─














 














s














u














g














g














e














s














t














i














o














n














-














m














a














n














a














g














e














r














.














c














s














s






























│














 














 














 














│














 














 














 














│














 














 














 














│














 














 














 














└














─














─














 














s














u














g














g














e














s














t














i














o














n














-














m














a














n














a














g














e














r














.














j














s














│






 






 






 






│






 






 






 






│






 






 






 






└






─






─






 






n






e






x






t






-






w






o






r






d






/














│














 














 














 














│














 














 














 














│














 














 














 














 














 














 














 














└














─














─














 














n














e














x














t














-














w














o














r














d














-














s














u














g














g














e














s














t














i














o














n














s














.














j














s






│


 


 


 


│


 


 


 


├


─


─


 


w


o


r


d


-


t


r


e


e


/






│






 






 






 






│






 






 






 






│






 






 






 






└






─






─






 






w






o






r






d






-






t






r






e






e






.






j






s






│


 


 


 


│


 


 


 


└


─


─


 


w


o


r


k


s


p


a


c


e


/






│






 






 






 






│






 






 






 






 






 






 






 






├






─






─






 






f






i






l






e






-






m






a






n






a






g






e






r






/














│














 














 














 














│














 














 














 














 














 














 














 














│














 














 














 














├














─














─














 














f














i














l














e














-














m














a














n














a














g














e














r














-














d














r














a














w














e














r














.














j














s






























│














 














 














 














│














 














 














 














 














 














 














 














│














 














 














 














├














─














─














 














f














i














l














e














-














m














a














n














a














g














e














r














.














c














s














s






























│














 














 














 














│














 














 














 














 














 














 














 














│














 














 














 














└














─














─














 














f














i














l














e














-














m














a














n














a














g














e














r














.














j














s














│






 






 






 






│






 






 






 






 






 






 






 






├






─






─






 






s






e






a






r






c






h






/














│














 














 














 














│














 














 














 














 














 














 














 














│














 














 














 














├














─














─














 














s














e














a














r














c














h














-














h














e














a














d














e














r














.














c














s














s






























│














 














 














 














│














 














 














 














 














 














 














 














│














 














 














 














└














─














─














 














s














e














a














r














c














h














-














h














e














a














d














e














r














.














j














s














│






 






 






 






│






 






 






 






 






 






 






 






└






─






─






 






t






o






o






l






b






a






r






/














│














 














 














 














│














 














 














 














 














 














 














 














 














 














 














 














├














─














─














 














t














o














o














l














b














a














r














-














s














i














d














e














b














a














r














.














c














s














s






























│














 














 














 














│














 














 














 














 














 














 














 














 














 














 














 














└














─














─














 














t














o














o














l














b














a














r














-














s














i














d














e














b














a














r














.














j














s


│
 
 
 
└
─
─
 
s
h
a
r
e
d
/


│


 


 


 


 


 


 


 


├


─


─


 


i


1


8


n


/






│






 






 






 






 






 






 






 






│






 






 






 






└






─






─






 






i






1






8






n






.






j






s






│


 


 


 


 


 


 


 


└


─


─


 


v


a


l


i


d


a


t


i


o


n


/






│






 






 






 






 






 






 






 






 






 






 






 






└






─






─






 






f






i






l






e






-






n






a






m






e






.






j






s
├── tests/
│
 
 
 
└
─
─
 
b
r
o
w
s
e
r
/


│


 


 


 


 


 


 


 


├


─


─


 


a


p


p


.


s


p


e


c


.


m


j


s






│


 


 


 


 


 


 


 


└


─


─


 


e


l


e


m


e


n


t


-


i


n


s


p


e


c


t


o


r


.


s


p


e


c


.


m


j


s
├── tools/
│
 
 
 
└
─
─
 
b
u
i
l
d
-
s
i
n
g
l
e
-
f
i
l
e
.
j
s
├── .gitignore
├── index.html
├── package-lock.json
├── package.json
├── playwright.config.mjs
├── script.js
└── style.css
```
