create database if not exists no_qos_merchant;
use no_qos_merchant;
create table if not exists merchants (merchant_id int primary key,merchant_code varchar(20) not null unique,merchant_name varchar(20) not null);
