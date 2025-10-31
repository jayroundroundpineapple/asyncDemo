
import { GameModel } from "./GameModel";
import { LanguageManager } from "./language/LanguageManager";
import RESSpriteFrame from "./RESSpriteFrame";
import MoneyChange from "./utils/MoneyChange";
import Utils from "./utils/Utils";

const { ccclass, property } = cc._decorator;

@ccclass
export default class GameUI extends cc.Component {
    @property(cc.Node)
    private finger: cc.Node = null;
    @property(cc.Node)
    private title: cc.Node = null
    @property(cc.Node)
    private title1: cc.Node = null
    @property(cc.Node)
    private itemArr: cc.Node[] = []
    @property(cc.Node)
    private bgNode: cc.Node = null
    @property(cc.Node)
    private maxBg: cc.Node = null
    @property(cc.Node)
    private maskNode: cc.Node = null
    @property(cc.Node)
    private resultNode: cc.Node = null

    originPosArr: cc.Vec3[] = []
    private bgmAudioFlag: boolean = true
    private canPlayMusic: boolean = false
    private gameModel: GameModel = null
    protected onLoad(): void {
        this.gameModel = new GameModel()
        this.gameModel.mGame = this
    }
    protected async start() {
        PlayerAdSdk.init();
        this.resize()
        let that = this;
        /**屏幕旋转尺寸改变 */
        cc.view.setResizeCallback(() => {
            that.resize();
        })

        this.resize()
        this.title.scale = this.title1.scale = 0
        this.finger.active = false
        let angleArr = [0, 0, 0]
        this.originPosArr = this.itemArr.map(node => node.position.clone());
        this.itemArr.forEach((node, index) => {
            node.position = cc.v3(0, -300, 0)
            node.angle = angleArr[index]
            node.active = true
            cc.tween(node).delay(index * 0.25+0.25)
                .to(0.3, { position: this.originPosArr[index],angle:0 },{easing:"quadOut"})
                .call(() => {
                    if (index == this.itemArr.length - 1) {
                        cc.tween(this.title)
                            .to(0.3, { scale: 1 }, { easing: "quadOut" })
                            .delay(0.35)
                            .to(0.2, { scale: 0 }, { easing: "quadIn" })
                            .call(() => {
                                this.titleAnim()
                            }).start()
                    }
                }).start()
        })

    }
    async titleAnim() {
        await this.fanpaiAnim()
        console.log("finished")
        cc.tween(this.title1)
            .to(0.5, { scale: 1 }, { easing: "quadIn" })
            .call(() => {
                setTimeout(() => {
                    this.showTipAnim()
                }, 100)
            })
            .start()

    }
    showTipAnim() {
        let light = this.itemArr[0].getChildByName('light')
        light.active = true
        cc.tween(light).repeatForever(
            cc.tween(light)
                .to(0.5, { opacity: 0 })
                .to(0.5, { opacity: 255 })
                .start()
        ).start()
        this.finger.active = true
        Utils.SetScale(this.finger, .95, 0.2, true)
        cc.find('Canvas').on('touchstart', () => {
            this.cashoutFunc()
        })
    }
    async fanpaiAnim() {
        await this.playFlipAnim()
        for (let i = 0; i < this.itemArr.length; i++) {
            const index = i >= this.itemArr.length - 1 ? 0 : i + 1;
            await this.exchangeAnim(i, index);
        }
    }
    playFlipAnim(): Promise<void> {
        return new Promise((resolve) => {
            let promises = []
            this.itemArr.forEach((node, index) => {
                promises.push(new Promise<void>(resolve1 => {
                    cc.tween(node)
                        .delay(0.08 * index + 0.2)
                        .to(0.2, { eulerAngles: cc.v3(0, 90, 0), scaleX: 0 })
                        .call(() => {
                            node.children[0].active = true;
                        })
                        .to(0.2, { eulerAngles: cc.v3(0, 0, 0), scaleX: 1 })
                        .call(() => {
                            resolve1();
                        })
                        .start();
                }))
            })
            Promise.all(promises).then(() => { resolve() })
        })
    }
    exchangeAnim(i1: number, i2: number): Promise<void> {
        return new Promise((resolve1) => {
            let promises = []
            promises.push(new Promise<void>(resolve => {
                cc.tween(this.itemArr[i1])
                    .to(0.45, { position: this.originPosArr[i2] }, { easing: "quadIn" })
                    .call(() => {
                        resolve()
                    })
                    .start()
            }))

            promises.push(new Promise<void>(resolve => {
                cc.tween(this.itemArr[i2])
                    .to(0.35, { position: this.originPosArr[i1] }, { easing: "quadIn" })
                    .call(() => {
                        resolve()
                    })
                    .start()
            }))
            Promise.all(promises).then(() => {
                this.updatePosArr()
                resolve1()
            })
        })
    }
    updatePosArr() {
        this.originPosArr = []
        this.originPosArr = this.itemArr.map(node => node.position.clone());
    }
    private getRandomInt(min: number, max: number) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }
    private resize() {
        const canvasValue: any = cc.Canvas.instance;
        let frameSize = cc.view.getFrameSize();
        let isVerTical = cc.winSize.height > cc.winSize.width
        if (isVerTical) {//竖屏
            if (cc.winSize.width / cc.winSize.height > 0.7) {
                cc.Canvas.instance.fitHeight = true;
                cc.Canvas.instance.fitWidth = false;
            } else {
                cc.Canvas.instance.fitHeight = false;
                cc.Canvas.instance.fitWidth = true;
            }
        } else {
            cc.Canvas.instance.fitHeight = true;
            cc.Canvas.instance.fitWidth = false;
        }
        cc.director.getScene().getComponentsInChildren(cc.Widget).forEach(function (t) {
            t.updateAlignment()
        });
        this.maxBg.active = !isVerTical
        this.bgNode.getComponent(cc.Widget).left = isVerTical ? 0 : cc.winSize.width / 6
    }
    private cashoutFunc() {
        console.log('跳转');
        this.canPlayMusic && cc.audioEngine.play(RESSpriteFrame.instance.clickAudioClip, false, 1)
        PlayerAdSdk.gameEnd()
        PlayerAdSdk.jumpStore()
    }
    protected onDisable(): void {

    }
}   
