export const enum JarType{
    Orange = 0,
    Pink = 1,
    Green = 2
}
export class GameConf{
    /**箱子里罐子X坐标 */
    public static BoxJarX = -45
    /**箱子里罐子横距离 */
    public static BoxJarXGap = 95
    /**箱子里罐子Y坐标 */
    public static BoxJarY = 80
    /**箱子里罐子横距离 */
    public static BoxJarYGap = 55
    /**行数 */
    public static RowNum = 9
    /**列数 */
    public static ColNum = 8
    /**纸箱个数 */
    public static BoxNum = 3
    /**纸箱容纳个数 */
    public static BoxCapacity = 6
    /**方块个数 */
    public static floorNum = 6
    /**罐子在方块上Y坐标 */
    public static floorPosY = 35
}

window['GameConf'] = GameConf