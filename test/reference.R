# 產生 test/reference.js：每一列是「JS 運算式 → R 算出的正確值」。
# 用法（在 biostat/ 目錄）：Rscript test/reference.R，再用瀏覽器開啟 test/index.html
library(survival); library(jsonlite)
ref <- list()
add <- function(js, r, tol = 1e-6) ref[[length(ref) + 1]] <<- list(js = js, r = unname(r), tol = tol)
v <- function(x) paste0("[", paste(x, collapse = ","), "]")

## 分布
add("normCdf(1.96)", pnorm(1.96), 1e-12); add("normSf(6)*1e9", pnorm(6, lower = FALSE) * 1e9, 1e-9)
add("normUp(0.025)", qnorm(.975), 1e-10); add("normUp(0.9)", qnorm(.1), 1e-10)
add("tUp(0.025,7)", qt(.975, 7), 1e-9); add("tSf(2.5,3.7)", pt(2.5, 3.7, lower = FALSE), 1e-10); add("tUp(0.025,1)", qt(.975, 1), 1e-8); add("tSf(1.3,5000)", pt(1.3, 5000, lower=FALSE), 1e-9)
add("chiUp(0.05,4)", qchisq(.95, 4), 1e-9); add("chiSf(30,3)*1e6", pchisq(30, 3, lower = FALSE) * 1e6, 1e-7)
add("fUp(0.05,3,20)", qf(.95, 3, 20), 1e-9); add("fSf(5.2,2,11.4)", pf(5.2, 2, 11.4, lower = FALSE), 1e-10)
add("tPdf(1.2,5)", dt(1.2, 5), 1e-10); add("chiPdf(3,4)", dchisq(3, 4), 1e-10); add("fPdf(1.5,3,12)", df(1.5, 3, 12), 1e-10)
add("binomCdf(3,20,0.15)", pbinom(3, 20, .15), 1e-10); add("poisCdf(4,2.5)", ppois(4, 2.5), 1e-10); add("poisPmf(2,2.5)", dpois(2, 2.5), 1e-10)
add("nctCdf(2.1,18,1.5)", pt(2.1, 18, 1.5), 1e-8); add("nctCdf(-2.1,18,1.5)", pt(-2.1, 18, 1.5), 1e-8); add("nctCdf(2,200,8)", pt(2, 200, 8), 1e-8)
add("ncfSf(3,2,27,6)", pf(3, 2, 27, 6, lower = FALSE), 1e-8)
for (a in list(c(3.5, 3, 20), c(4.2, 5, 60), c(2, 3, 6), c(6, 4, 4))) add(sprintf("tukeySf(%s)", paste(a, collapse = ",")), ptukey(a[1], a[2], a[3], lower = FALSE), 2e-5)
add("tukeyUp(0.05,4,16)", qtukey(.95, 4, 16), 1e-3)

## 描述、t 檢定
x <- c(5.1, 6.3, 4.8, 7.2, 5.9, 6.6, 5.4, 8.1); y <- c(4.2, 5.0, 4.9, 6.1, 4.4, 5.3, 4.7)
add(sprintf("sd(%s)", v(x)), sd(x)); add(sprintf("quantile(%s,0.25)", v(x)), quantile(x, .25)); add(sprintf("describe(%s).skew", v(x)), mean((x-mean(x))^3)/mean((x-mean(x))^2)^1.5)
w <- t.test(x, y); s <- t.test(x, y, var.equal = TRUE); o <- t.test(x, mu = 5)
S <- sprintf("tTwo(summ(%s),summ(%s))", v(x), v(y))
add(paste0(S, ".p"), w$p.value); add(paste0(S, ".df"), w$parameter); add(paste0(S, ".lo"), w$conf.int[1]); add(paste0(S, ".hi"), w$conf.int[2])
add(sprintf("tTwo(summ(%s),summ(%s),0.95,true).p", v(x), v(y)), s$p.value)
add(sprintf("tOne(summ(%s),5).p", v(x)), o$p.value); add(sprintf("tOne(summ(%s),5).t", v(x)), o$statistic)

## ANOVA
g <- list(c(12, 15, 11, 14, 13), c(16, 18, 15, 17, 19, 16), c(14, 13, 16, 15)); G <- paste0("[", paste(sapply(g, v), collapse = ","), "]")
d <- data.frame(y = unlist(g), g = factor(rep(1:3, lengths(g)))); a <- summary(aov(y ~ g, d))[[1]]; W <- oneway.test(y ~ g, d); T <- TukeyHSD(aov(y ~ g, d))$g
add(sprintf("anova(%s).F", G), a$F[1]); add(sprintf("anova(%s).p", G), a$P[1]); add(sprintf("welchAnova(%s).F", G), W$statistic); add(sprintf("welchAnova(%s).p", G), W$p.value)
add(sprintf("levene(%s).p", G), car::leveneTest(y ~ g, d)$P[1])
add(sprintf("posthoc(%s).map(r=>r.tukey)", G), as.numeric(T[, 4]), 2e-5); add(sprintf("posthoc(%s).map(r=>r.lo)", G), as.numeric(T[, 2]), 1e-3)
pw <- function(m) { p <- pairwise.t.test(d$y, d$g, p.adjust = m)$p.value; c(p[1, 1], p[2, 1], p[2, 2]) }
add(sprintf("posthoc(%s).map(r=>r.holm)", G), pw("holm")); add(sprintf("posthoc(%s).map(r=>r.bonf)", G), pw("bonferroni"))
add("padjust([0.01,0.04,0.03,0.2],'BH')", p.adjust(c(.01, .04, .03, .2), "BH"))

## 無母數
add(sprintf("mannWhitney(%s,%s).p", v(x), v(y)), wilcox.test(x, y)$p.value); add(sprintf("mannWhitney(%s,%s).U", v(x), v(y)), wilcox.test(x, y)$statistic)
add("mannWhitney([1,2,2,3,5],[2,4,5,6,7,7]).p", suppressWarnings(wilcox.test(c(1,2,2,3,5), c(2,4,5,6,7,7)))$p.value)
dd <- c(1.1, -0.4, 2.3, 0.9, 1.7, -0.2, 3.1, 0.6); add(sprintf("signedRank(%s).p", v(dd)), wilcox.test(dd)$p.value)
dt2 <- c(1, 1, -2, 3, 0, 4, 5, -1, 2); add(sprintf("signedRank(%s).p", v(dt2)), suppressWarnings(wilcox.test(dt2))$p.value)
add(sprintf("kruskal(%s).p", G), kruskal.test(g)$p.value)
add(sprintf("kruskal(%s).dunn.map(r=>r.holm)", G), rstatix::dunn_test(d, y ~ g)$p.adj)

## 比例與列聯表
add("wilson(7,40).lo", prop.test(7, 40, correct = FALSE)$conf.int[1]); add("wilson(7,40).hi", prop.test(7, 40, correct = FALSE)$conf.int[2])
nc <- DescTools::BinomDiffCI(56, 70, 48, 80, method = "score"); add("propDiff(56,70,48,80).lo", nc[2]); add("propDiff(56,70,48,80).hi", nc[3])
m <- matrix(c(12, 38, 25, 25), 2, byrow = TRUE); add("chisq([[12,38],[25,25]]).p", chisq.test(m, correct = FALSE)$p.value); add("chisq([[12,38],[25,25]],true).p", chisq.test(m)$p.value)
m3 <- matrix(c(10, 20, 30, 15, 25, 12), 2, byrow = TRUE); add("chisq([[10,20,30],[15,25,12]]).x2", chisq.test(m3)$statistic)
add("fisher(12,38,25,25)", fisher.test(m)$p.value); add("fisher(1,9,6,4)", fisher.test(matrix(c(1, 9, 6, 4), 2, byrow = TRUE))$p.value)
lr <- glm(cbind(c(12, 25), c(38, 25)) ~ c(1, 0), family = binomial); ci <- confint.default(lr)[2, ]; add("twoByTwo(12,38,25,25).orLo", exp(ci[1]), 1e-6); add("twoByTwo(12,38,25,25).orHi", exp(ci[2]), 1e-6)
lb <- glm(cbind(c(12, 25), c(38, 25)) ~ c(1, 0), family = binomial("log"), start = c(-.7, -.7), control = list(epsilon = 1e-14)); rr <- exp(c(coef(lb)[2], confint.default(lb)[2, ])); add("twoByTwo(12,38,25,25).rr", rr[1]); add("twoByTwo(12,38,25,25).rrLo", rr[2]); add("twoByTwo(12,38,25,25).rrHi", rr[3])
add("mcnemar(15,5).p", mcnemar.test(matrix(c(30, 5, 15, 50), 2))$p.value); add("mcnemar(15,5).exact", binom.test(5, 20)$p.value)

## 相關與迴歸（cars、mtcars）
X <- cars$speed; Y <- cars$dist; ct <- cor.test(X, Y)
add(sprintf("corr(%s,%s).p*1e12", v(X), v(Y)), ct$p.value * 1e12, 1e-6); add(sprintf("corr(%s,%s).lo", v(X), v(Y)), ct$conf.int[1])
sp <- suppressWarnings(cor.test(x[1:7], y, method = "spearman", exact = FALSE)); add(sprintf("spearman(%s,%s).p", v(x[1:7]), v(y)), sp$p.value)
f <- summary(lm(mpg ~ wt + hp, mtcars)); D <- paste0("[", paste(sprintf("[1,%s,%s]", mtcars$wt, mtcars$hp), collapse = ","), "]")
add(sprintf("ols(%s,%s).b", D, v(mtcars$mpg)), as.numeric(coef(f)[, 1])); add(sprintf("ols(%s,%s).se", D, v(mtcars$mpg)), as.numeric(coef(f)[, 2])); add(sprintf("ols(%s,%s).p", D, v(mtcars$mpg)), as.numeric(coef(f)[, 4])); add(sprintf("ols(%s,%s).r2adj", D, v(mtcars$mpg)), f$adj.r.squared)
l <- summary(glm(am ~ wt, binomial, mtcars)); D <- paste0("[", paste(sprintf("[1,%s]", mtcars$wt), collapse = ","), "]")
add(sprintf("logistic(%s,%s).b", D, v(mtcars$am)), as.numeric(coef(l)[, 1]), 1e-5); add(sprintf("logistic(%s,%s).p", D, v(mtcars$am)), as.numeric(coef(l)[, 4]), 1e-5)
r <- pROC::roc(mtcars$am, mtcars$mpg, quiet = TRUE, direction = "<"); rc <- pROC::ci.auc(r); add(sprintf("roc(%s,%s).auc", v(mtcars$mpg), v(mtcars$am)), rc[2]); add(sprintf("roc(%s,%s).lo", v(mtcars$mpg), v(mtcars$am)), rc[1])

## 存活（Freireich 1963 白血病資料）
t <- c(6,6,6,6,7,9,10,10,11,13,16,17,19,20,22,23,25,32,32,34,35, 1,1,2,2,3,4,4,5,5,8,8,8,8,11,11,12,12,15,17,22,23)
e <- c(1,1,1,0,1,0,1,0,0,1,1,0,0,0,1,1,0,0,0,0,0, rep(1, 21)); z <- rep(c(1, 0), each = 21); A <- paste(v(t), v(e), v(z), sep = ",")
sf <- survfit(Surv(t, e) ~ 1, subset = z == 1); ss <- summary(sf); K <- sprintf("km(%s,%s)", v(t[1:21]), v(e[1:21]))
add(paste0(K, ".steps.map(s=>s.S)"), ss$surv); add(paste0(K, ".steps.map(s=>s.lo)"), ss$lower); add(paste0(K, ".median"), summary(sf)$table["median"])
sf2 <- survfit(Surv(1:10, rep(1, 10)) ~ 1); add("km([1,2,3,4,5,6,7,8,9,10],[1,1,1,1,1,1,1,1,1,1]).median", summary(sf2)$table["median"])
sd1 <- survdiff(Surv(t, e) ~ z); add(sprintf("logrank(%s).x2", A), sd1$chisq); add(sprintf("logrank(%s).E", A), sd1$exp[2])
cx <- summary(coxph(Surv(t, e) ~ z)); add(sprintf("cox(%s).hr", A), cx$conf.int[1]); add(sprintf("cox(%s).lo", A), cx$conf.int[3], 1e-5); add(sprintf("cox(%s).p", A), cx$coef[5], 1e-6)

## 檢定力
add("powerT(0.5,64,64)", power.t.test(64, .5, strict = TRUE)$power); add("powerT(0.8,20,30)", pwr::pwr.t2n.test(20, 30, .8)$power); add("powerPaired(0.4,30)", power.t.test(30, .4, type = "paired", strict = TRUE)$power)
add("solveN(n=>powerT(0.5,n,n),0.8)", ceiling(power.t.test(delta = .5, power = .8)$n)); add("powerAnova(0.25,4,45)", pwr::pwr.anova.test(4, 45, .25)$power)
add("solveN(n=>powerProp(0.3,0.45,n),0.9)", ceiling(power.prop.test(p1 = .3, p2 = .45, power = .9)$n)); add("powerProp(0.3,0.45,150)", power.prop.test(150, .3, .45)$power)
add("nEvents(0.7,0.05,0.8)", (qnorm(.975) + qnorm(.8))^2 / (.25 * log(.7)^2)); add("nCorr(0.3,0.05,0.8)", ((qnorm(.975) + qnorm(.8)) / atanh(.3))^2 + 3)
add("nNIProp(0.85,0.85,0.1,0.025,0.9)", (qnorm(.975) + qnorm(.9))^2 * 2 * .85 * .15 / .01); add("nNIMean(10,4,0,0.025,0.9)", 2 * (10 * (qnorm(.975) + qnorm(.9)) / 4)^2)

## 群集逐次（以多變量常態積分獨立驗證）
cross <- function(b, drift = 0) { K <- length(b); S <- outer(1:K, 1:K, function(i, j) sqrt(pmin(i, j) / pmax(i, j))); mu <- drift * sqrt(1:K / K); set.seed(1); 1 - mvtnorm::pmvnorm(-b, b, mean = mu, corr = S, algorithm = mvtnorm::GenzBretz(1e6, 1e-7))[1] }
add("seqCross([1.96,1.96,1.96]).at(-1)", cross(rep(1.96, 3)), 1e-5); add("seqCross([1.96,1.96,1.96,1.96,1.96],2.8).at(-1)", cross(rep(1.96, 5), 2.8), 1e-5)
add("seqCross(seqBounds(5,0.05,'obf')).at(-1)", .05, 1e-6); add("seqBounds(5,0.05,'pocock')[0]", 2.413, 6e-4); add("seqBounds(5,0.05,'obf')[4]", 2.040, 6e-4)  # Jennison & Turnbull 表 2.1、2.3

## BE 與統合分析
se <- sqrt(2 * log(1 + .25^2) / 24); add("be(0.95,0.25,24).lo", .95 * exp(-qt(.95, 22) * se)); add("be(0.95,0.25,24).p", max(pt((log(.95) - log(.8)) / se, 22, lower = FALSE), pt((log(1.25) - log(.95)) / se, 22, lower = FALSE)))
yi <- c(-.51, -.22, -.35, .05, -.6); si <- c(.2, .15, .25, .18, .3); w0 <- 1/si^2; mf <- weighted.mean(yi, w0); Q <- sum(w0 * (yi - mf)^2); t2 <- max(0, (Q - 4) / (sum(w0) - sum(w0^2) / sum(w0))); w1 <- 1 / (si^2 + t2); M <- sprintf("meta(%s,%s)", v(yi), v(si))
add(paste0(M, ".fixed.est"), mf); add(paste0(M, ".Q"), Q); add(paste0(M, ".tau2"), t2); add(paste0(M, ".random.est"), weighted.mean(yi, w1)); add(paste0(M, ".random.se"), 1 / sqrt(sum(w1)))

## Bootstrap 與蒙地卡羅
bx <- c(2,3,3,4,4,5,5,6,6,7,8,9,10,12,14,15,18,22,30,45); set.seed(1); bb <- boot::boot(bx, function(d, i) mean(d[i]), 499); reps <- as.numeric(bb$t); L <- boot::empinf(data = bx, statistic = function(d, i) mean(d[i]), type = "jack", stype = "i")
a <- sum(L^3) / (6 * sum(L^2)^1.5); z0 <- qnorm(mean(reps < mean(bx))); zz <- z0 + qnorm(c(.025, .975)); BC <- sprintf("bca(%s,%s,%s)", v(reps), mean(bx), v(L / length(bx)))
add(paste0(BC, ".a"), a); add(paste0("[", BC, ".lo,", BC, ".hi]"), quantile(reps, pnorm(z0 + zz / (1 - a * zz))))
add(sprintf("bootstrap([%s],g=>mean(g[0]),50,rng(1)).infl", v(bx)), L / length(bx))
pct <- quantile(replicate(2e5, mean(sample(bx, replace = TRUE))), c(.025, .975)); add(sprintf("(r=>[r.lo,r.hi])(bootstrap([%s],g=>mean(g[0]),40000,rng(1)))", v(bx)), pct, 0.015)  # 隨機結果，容許 1.5%
conc <- function(t, dose, tau, ti, cl, V) { k <- cl / V; rowSums(sapply(0:60, function(j) { s <- t + j * tau; dose / ti / cl * (1 - exp(-k * pmin(s, ti))) * exp(-k * pmax(s - ti, 0)) })) }  # 逐劑疊加，獨立於封閉解
gt <- (seq_len(4e5) - .5) / 4e5 * 8
add("[fTmic(1000,8,0.5,10,20,4),fTmic(1000,8,3,10,20,4),fTmic(1000,8,3,4,20,4)]", c(mean(conc(gt, 1000, 8, .5, 10, 20) > 4), mean(conc(gt, 1000, 8, 3, 10, 20) > 4), mean(conc(gt, 1000, 8, 3, 4, 20) > 4)), 1e-5)
add("fTmic(1000,8,3,10,20,40)", mean(conc(gt, 1000, 8, 3, 10, 20) > 40), 1e-9)

## 資訊準則與貝氏估計
bw <- MASS::birthwt; gm <- glm(low ~ lwt + age, binomial, bw); LX <- paste0("[", paste(sprintf("[1,%s,%s]", bw$lwt, bw$age), collapse = ","), "]")
add(sprintf("(m=>{const r=ic(-2*m.ll,3,189);return [r.aic,r.bic]})(logistic(%s,%s))", LX, v(bw$low)), c(AIC(gm), BIC(gm)))
lf <- lm(bwt ~ lwt, bw); add(sprintf("(m=>ic(189*(Math.log(2*Math.PI*sum(m.res.map(e=>e*e))/189)+1),3,189).aic)(ols(%s,%s))", paste0("[", paste(sprintf("[1,%s]", bw$lwt), collapse = ","), "]"), v(bw$bwt)), AIC(lf)); add("ic(100,4,20).aicc", 108 + 40 / 15)
add("[betaPdf(0.3,6,14),betaPdf(0.02,0.5,3)]", dbeta(c(.3, .02), c(6, .5), c(14, 3))); add("[betaUp(0.975,14,26),betaUp(0.025,14,26),betaUp(0.025,0.5,30)]", c(qbeta(c(.025, .975), 14, 26), qbeta(.975, .5, 30)), 1e-8); add("1-betaCdf(0.3,14,26)", 1 - pbeta(.3, 14, 26), 1e-10)
o2 <- log(1.09); s2 <- log(1 + .15^2); op <- optimize(function(e) (log(40) - log(100 / (4 * exp(e))))^2 / s2 + e^2 / o2, c(-3, 3), tol = 1e-10)$minimum
add(sprintf("Math.exp(bayesNorm(Math.log(4),%.15g,Math.log(2.5),%.15g).m)", sqrt(o2), sqrt(s2)), 4 * exp(op))

writeLines(paste0("const REFERENCE = ", toJSON(ref, auto_unbox = TRUE, digits = NA), ";"), "test/reference.js")
cat(length(ref), "項參考值已寫入\n")
