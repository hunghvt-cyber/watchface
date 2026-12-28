import ui from '@zos/ui'

const ROOT = 'images/'

// Date digit cells (digit_0..9.png): 16x24.
const DATE_DIGITS = []
for (let i = 0; i < 10; i++) {
  DATE_DIGITS.push(ROOT + 'digit_' + i + '.png')
}

// Battery digit cells (bat_0..9.png): 16x28.
const BATTERY_DIGITS = []
for (let i = 0; i < 10; i++) {
  BATTERY_DIGITS.push(ROOT + 'bat_' + i + '.png')
}

// Index 0 = Monday ... index 6 = Sunday (matches IMG_WEEK order).
// Vietnamese labels: T2, T3, T4, T5, T6, T7, CN.
const VI_WEEKDAYS = [
  ROOT + 'weekday_t2.png',
  ROOT + 'weekday_t3.png',
  ROOT + 'weekday_t4.png',
  ROOT + 'weekday_t5.png',
  ROOT + 'weekday_t6.png',
  ROOT + 'weekday_t7.png',
  ROOT + 'weekday_cn.png',
]

WatchFace({
  initView() {
    const onlyNormal = ui.show_level.ONLY_NORMAL

    // Opaque pure-black base in both states (only background in AOD).
    ui.createWidget(ui.widget.FILL_RECT, {
      x: px(0),
      y: px(0),
      w: px(466),
      h: px(466),
      color: 0x000000,
    })

    // Normal-mode dial: minute track, batons, XII / IX / VI and window frame.
    ui.createWidget(ui.widget.IMG, {
      x: px(0),
      y: px(0),
      w: px(466),
      h: px(466),
      src: ROOT + 'dial_bg.png',
      show_level: onlyNormal,
    })

    // Battery on the left: percentage + "%" only (no icon).
    try {
      ui.createWidget(ui.widget.TEXT_IMG, {
        x: px(96),
        y: px(219),
        w: px(76),
        h: px(28),
        type: ui.data_type.BATTERY,
        font_array: BATTERY_DIGITS,
        h_space: 0,
        align_h: ui.align.CENTER_H,
        unit_sc: ROOT + 'percent.png',
        unit_tc: ROOT + 'percent.png',
        unit_en: ROOT + 'percent.png',
        show_level: onlyNormal,
      })
    } catch (e) {
      console.log('Nocturne TEXT_IMG failed: ' + e)
    }

    // Vietnamese weekday in the left cell of the window: T2..T7, CN.
    try {
      ui.createWidget(ui.widget.IMG_WEEK, {
        x: px(295),
        y: px(221),
        week_en: VI_WEEKDAYS,
        week_tc: VI_WEEKDAYS,
        week_sc: VI_WEEKDAYS,
        show_level: onlyNormal,
      })
    } catch (e) {
      console.log('Nocturne IMG_WEEK failed: ' + e)
    }

    // Calendar day only in the right cell, two digits with leading zero (01..31).
    try {
      ui.createWidget(ui.widget.IMG_DATE, {
        day_startX: px(370),
        day_startY: px(221),
        day_zero: 1,
        day_space: 0,
        day_align: ui.align.LEFT,
        day_follow: 0,
        day_en_array: DATE_DIGITS,
        day_sc_array: DATE_DIGITS,
        day_tc_array: DATE_DIGITS,
        show_level: onlyNormal,
      })
    } catch (e) {
      console.log('Nocturne IMG_DATE failed: ' + e)
    }

    // Analog hands: hour and minute only, visible in Normal and AOD.
    // hour_hand.png: 24x137, pivot (12,127). minute_hand.png: 22x214, pivot (11,204).
    ui.createWidget(ui.widget.TIME_POINTER, {
      hour_centerX: px(233),
      hour_centerY: px(233),
      hour_posX: px(12),
      hour_posY: px(127),
      hour_path: ROOT + 'hour_hand.png',
      minute_centerX: px(233),
      minute_centerY: px(233),
      minute_posX: px(11),
      minute_posY: px(204),
      minute_path: ROOT + 'minute_hand.png',
    })

    // Center hub ring: 32x32 at (217,217), drawn above both hands.
    ui.createWidget(ui.widget.IMG, {
      x: px(217),
      y: px(217),
      w: px(32),
      h: px(32),
      src: ROOT + 'hand_hub.png',
    })
  },

  onInit() {
    console.log('NocturneFull onInit invoke')
  },

  build() {
    console.log('NocturneFull build invoke')
    this.initView()
  },

  onDestroy() {
    console.log('NocturneFull onDestroy invoke')
  },
})
