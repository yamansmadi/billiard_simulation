import * as THREE from 'three';

/**
 * إنشاء خط التسديد المبدئي
 * @returns {THREE.Line}
 */
export function createAimLine() {
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(6); // نقطتان × 3 إحداثيات (x, y, z)
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const material = new THREE.LineBasicMaterial({
    color: 0xffdd44,
    linewidth: 2, // قد لا يعمل السمك في بعض المتصفحات بسبب قيود WebGL، لكن اللون يعمل دائمًا
  });

  const line = new THREE.Line(geometry, material);
  line.visible = false; // يكون مخفيًا في البداية حتى يتم استدعاء التحديث
  return line;
}

/**
 * تحديث طول ومكان خط التسديد ديناميكيًا
 * @param {THREE.Line} aimLine - مجسم الخط المستهدف
 * @param {THREE.Vector3} startPoint - نقطة بداية الخط (مثلاً موقع العصا أو خلف الكرة)
 * @param {THREE.Vector3} endPoint - نقطة نهاية الخط (موقع الكرة)
 * @param {number} [lengthMultiplier=1] - معامل اختياري لزيادة الطول (مثلاً: 2 يضاعف طول الخط في نفس الاتجاه)
 */
export function updateAimLine(aimLine, startPoint, endPoint, lengthMultiplier = 1) {
  if (!aimLine || !aimLine.geometry) return;

  const positions = aimLine.geometry.attributes.position.array;

  // 1. تحديد نقطة البداية للخط
  positions[0] = startPoint.x;
  positions[1] = startPoint.y;
  positions[2] = startPoint.z;

  // 2. حساب نقطة النهاية بناءً على معامل الطول
  if (lengthMultiplier === 1) {
    // إذا كان الطول عادي، ينتهي الخط عند الكرة تمامًا
    positions[3] = endPoint.x;
    positions[4] = endPoint.y;
    positions[5] = endPoint.z;
  } else {
    // حساب اتجاه الخط من البداية للنهاية وتمديده بناءً على المعامل
    const direction = new THREE.Vector3().subVectors(endPoint, startPoint);
    const extendedTarget = new THREE.Vector3()
      .copy(startPoint)
      .addScaledVector(direction, lengthMultiplier);

    positions[3] = extendedTarget.x;
    positions[4] = extendedTarget.y;
    positions[5] = extendedTarget.z;
  }

  // 3. إبلاغ Three.js بأن المصفوفة تغيرت ليقوم بإعادة رسمها فوراً
  aimLine.geometry.attributes.position.needsUpdate = true;
  
  // 4. إظهار الخط
  aimLine.visible = true;
}