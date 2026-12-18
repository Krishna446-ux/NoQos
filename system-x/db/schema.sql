CREATE DATABASE IF NOT EXISTS system_x;
USE system_x;

CREATE TABLE IF NOT EXISTS branches (
  id INT PRIMARY KEY,
  name VARCHAR(60) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS products (
  id INT PRIMARY KEY,
  sku VARCHAR(30) NOT NULL UNIQUE,
  name VARCHAR(100) NOT NULL
);

CREATE TABLE IF NOT EXISTS inventory (
  branch_id INT NOT NULL,
  product_id INT NOT NULL,
  quantity INT NOT NULL CHECK (quantity BETWEEN 0 AND 1000000),
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (branch_id, product_id),
  FOREIGN KEY (branch_id) REFERENCES branches(id),
  FOREIGN KEY (product_id) REFERENCES products(id)
);

INSERT IGNORE INTO branches VALUES (1, 'North Zone'), (2, 'Central Zone'), (3, 'South Zone');
INSERT IGNORE INTO products VALUES
  (1, 'SX-101', 'Barcode scanner'), (2, 'SX-102', 'Thermal labels'),
  (3, 'SX-103', 'Packing cartons'), (4, 'SX-104', 'Safety gloves'),
  (5, 'SX-105', 'Storage bins'), (6, 'SX-106', 'Shipping tape');

INSERT IGNORE INTO inventory (branch_id, product_id, quantity) VALUES
  (1,1,42),(1,2,175),(1,3,95),(1,4,8),(1,5,30),(1,6,0),
  (2,1,15),(2,2,90),(2,3,40),(2,4,60),(2,5,9),(2,6,22),
  (3,1,7),(3,2,120),(3,3,55),(3,4,0),(3,5,16),(3,6,85);
